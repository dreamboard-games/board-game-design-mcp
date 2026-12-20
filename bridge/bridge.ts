import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
  StreamableHTTPClientTransport,
  StreamableHTTPError,
} from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
  type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import pkg from "../package.json" with { type: "json" };
import tools from "./tools.json" with { type: "json" };

const identity = { name: pkg.name, version: pkg.version };
const signIn = "Use the Dreamboard OAuth connector at https://api.dreamboard.games/mcp or restart the bridge with a valid Dreamboard access token supplied by your host. Never paste credentials into chat.";

export async function connectDreamboard(accessToken: string) {
  const client = new Client(identity);
  const transport = new StreamableHTTPClientTransport(
    new URL("https://api.dreamboard.games/mcp"),
    { requestInit: { headers: { Authorization: `Bearer ${accessToken}` } } },
  );
  await client.connect(transport);
  return client;
}

function failure(text: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text }] };
}

// Each stdio process belongs to one user. Only a tool call opens a connection.
export function createBridge(accessToken: string | undefined) {
  const server = new Server(identity, {
    capabilities: { tools: {} },
    instructions: "Browse the tool catalog locally. Calling any tool requires Dreamboard OAuth. Ask before saving a project or preparing a playtest.",
  });
  let connection: Promise<Client> | undefined;
  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }, { signal }) => {
    if (!tools.some(tool => tool.name === params.name)) {
      throw new McpError(ErrorCode.InvalidParams, "Unknown tool. Use tools/list to see the available tools.");
    }
    if (!accessToken) return failure(signIn);

    try {
      connection ??= connectDreamboard(accessToken).catch(error => {
        connection = undefined;
        throw error;
      });
      const client = await connection;
      signal.throwIfAborted();
      return await client.callTool(
        { name: params.name, arguments: params.arguments },
        undefined,
        { signal },
      );
    } catch (error) {
      // HTTP errors may contain response bodies. Never echo them or replay a write.
      if (error instanceof StreamableHTTPError && (error.code === 401 || error.code === 403)) {
        return failure(signIn);
      }
      return failure("Dreamboard could not confirm the result. Check the project in Studio before retrying an edit.");
    }
  });
  server.onclose = () => { void connection?.then(client => client.close()).catch(() => {}); };
  return server;
}
