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
} from "@modelcontextprotocol/sdk/types.js";
import { demoCall, failure } from "./demo.ts";
import { createTemplateReader } from "./templates.ts";
import pkg from "../package.json" with { type: "json" };
import tools from "./tools.json" with { type: "json" };

const identity = { name: pkg.name, version: pkg.version };
const signIn = "Sign in with Dreamboard OAuth at https://glama.ai/mcp/connectors/games.dreamboard/studio (Try in Browser → Authenticate) or restart the bridge with a valid access token supplied by your host. Never paste credentials into chat.";

export async function connectDreamboard(accessToken: string) {
  const client = new Client(identity);
  const transport = new StreamableHTTPClientTransport(
    new URL("https://api.dreamboard.games/mcp"),
    { requestInit: { headers: { Authorization: `Bearer ${accessToken}` } } },
  );
  await client.connect(transport);
  return client;
}

// Each process belongs to one user. Only signed-in calls reach the MCP endpoint.
export function createBridge(accessToken: string | undefined) {
  const readTemplates = createTemplateReader();
  const server = new Server(identity, {
    capabilities: { tools: {} },
    instructions: "Without OAuth, browse the public Studio catalog with offline fallback and read bundled guides. Sign in for projects and read the template again before remixing. Ask before saving a project or preparing a playtest.",
  });
  let connection: Promise<Client> | undefined;
  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }, { signal }) => {
    if (!tools.some(tool => tool.name === params.name)) {
      throw new McpError(ErrorCode.InvalidParams, "Unknown tool. Use tools/list to see the available tools.");
    }
    if (!accessToken) return (await demoCall(params.name, params.arguments ?? {}, readTemplates)) ?? failure(signIn);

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
