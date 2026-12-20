import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { ListToolsResultSchema } from "@modelcontextprotocol/sdk/types.js";
import { afterEach, expect, test, vi } from "vitest";
import { createBridge } from "./bridge.ts";
import templates from "./demo/templates.json" with { type: "json" };
import catalog from "./tools.json" with { type: "json" };

const clientInfo = { name: "bridge-test", version: "1" };
const read = { name: "list_templates", arguments: {} };
const write = { name: "create_project", arguments: { request_id: "8bb8762f-4cc6-4a68-8c15-b46cc7a376fa" } };

afterEach(() => vi.unstubAllGlobals());

test("a fresh stdio process advertises the reviewed catalog without credentials", async () => {
  const client = new Client(clientInfo);
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["bridge/stdio.ts"],
    env: { DREAMBOARD_ACCESS_TOKEN: "" },
  });
  try {
    await client.connect(transport);
    const result = await client.listTools();
    expect(ListToolsResultSchema.parse(result).tools).toEqual(catalog);
    expect(new Set(result.tools.map(t => t.name)).size).toBe(catalog.length);
    for (const tool of result.tools) {
      expect(tool.title).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(typeof tool.annotations?.readOnlyHint).toBe("boolean");
      expect(typeof tool.annotations?.destructiveHint).toBe("boolean");
    }
  } finally {
    await client.close();
  }
});

async function connect(token?: string) {
  const [local, remote] = InMemoryTransport.createLinkedPair();
  const server = createBridge(token);
  await server.connect(remote);
  const client = new Client(clientInfo);
  await client.connect(local);
  return client;
}

test("anonymous reads and writes never send arguments over the network", async () => {
  const fetch = vi.fn(async (_url: string, _options: RequestInit) => Response.json({ templates }));
  vi.stubGlobal("fetch", fetch);
  const client = await connect();
  await client.listTools();
  await client.callTool({ name: "read_guide", arguments: {} });
  expect(fetch).not.toHaveBeenCalled();
  const publicCalls = [
    read,
    { name: "read_template", arguments: { template_id: "kitbitz-creatures" } },
    { name: "read_guide", arguments: { topic: "design" } },
  ];
  for (const call of publicCalls) {
    const result = await client.callTool(call);
    expect(result.structuredContent).toBeDefined();
    expect(result.content).toEqual([{ type: "text", text: expect.any(String) }]);
  }
  for (const { name } of catalog) {
    if (publicCalls.some(call => call.name === name)) continue;
    const call = { name, arguments: write.arguments };
    const result = await client.callTool(call);
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).toContain("OAuth");
    expect(JSON.stringify(result)).not.toContain(write.arguments.request_id);
  }
  expect(fetch).toHaveBeenCalledTimes(1);
  const [url, options] = fetch.mock.calls[0];
  expect(url).toBe("https://dreamboard.games/generated/catalog/templates-v1.json");
  expect(options).toEqual({ credentials: "omit", redirect: "error", signal: expect.any(AbortSignal) });
  await client.close();
});

test("only selected tools can reach Dreamboard, even with a token", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const client = await connect("test-only");
  await client.listTools();
  await expect(client.callTool({ name: "delete_cards" })).rejects.toThrow("Unknown tool");
  expect(fetch).not.toHaveBeenCalled();
  await client.close();
});

test.each([401, 403])("a rejected OAuth token returns guidance without leaking the %i response", async status => {
  const fetch = vi.fn(async () => new Response("private-error", { status }));
  vi.stubGlobal("fetch", fetch);
  const client = await connect("test-only");
  for (const call of [write, read]) {
    const result = await client.callTool(call);
    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).toContain("OAuth");
    expect(JSON.stringify(result)).not.toMatch(/private-error|test-only/);
  }
  expect(fetch).toHaveBeenCalledTimes(2);
  await client.close();
});

test("authorized calls preserve arguments and structured results without replaying a failed save", async () => {
  const calls: unknown[] = [];
  const requests: Request[] = [];
  const success = { content: [{ type: "text", text: "Found" }], structuredContent: { templates: [] } };
  vi.stubGlobal("fetch", async (url: URL, options: RequestInit) => {
    const request = new Request(url, options);
    requests.push(request);
    if (request.method === "GET") return new Response(null, { status: 405 });
    const { method, params, id } = await request.json();
    const reply = (result: unknown) => Response.json({ jsonrpc: "2.0", id, result });
    if (method === "initialize") {
      return reply({ protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: clientInfo });
    }
    if (method === "notifications/initialized") return new Response(null, { status: 202 });
    if (method !== "tools/call") return new Response(null, { status: 400 });
    calls.push(params);
    if (params.name === write.name) return new Response("private-error", { status: 503 });
    return reply(success);
  });
  const client = await connect("test-only");
  expect(await client.callTool({ ...read, _meta: { private: "local" } })).toEqual(success);
  const template = { name: "read_template", arguments: { template_id: "kitbitz-creatures" } };
  const guide = { name: "read_guide", arguments: { topic: "design" } };
  expect(await client.callTool(template)).toEqual(success);
  expect(await client.callTool(guide)).toEqual(success);
  const failure = await client.callTool(write);
  expect(failure.isError).toBe(true);
  expect(JSON.stringify(failure)).not.toContain("private-error");
  expect(calls).toEqual([read, template, guide, write]);
  for (const request of requests) {
    expect(request.url).toBe("https://api.dreamboard.games/mcp");
    expect(request.headers.get("authorization")).toBe("Bearer test-only");
  }
  await client.close();
});
