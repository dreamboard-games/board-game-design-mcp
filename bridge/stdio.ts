import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createBridge } from "./bridge.ts";

const bridge = createBridge(process.env.DREAMBOARD_ACCESS_TOKEN?.trim());
await bridge.connect(new StdioServerTransport());
process.stdin.once("end", () => void bridge.close());
