import { writeFile } from "node:fs/promises";
import { connectDreamboard } from "./bridge.ts";
import catalog from "./tools.json" with { type: "json" };

const token = process.env.DREAMBOARD_ACCESS_TOKEN?.trim();
if (!token) throw new Error("Refreshing the catalog requires a Dreamboard OAuth access token.");

try {
  const client = await connectDreamboard(token);
  try {
    const { tools, nextCursor } = await client.listTools();
    if (nextCursor) throw new Error("Incomplete tool list");
    // Only refresh published names and portable fields. Never copy host metadata.
    const updated = catalog.map(({ name }) => {
      const tool = tools.find(item => item.name === name);
      if (!tool?.description || !tool.annotations?.title) throw new Error("Incomplete descriptor");
      const { description, inputSchema, annotations } = tool;
      return { name, title: annotations.title, description, inputSchema, annotations };
    });
    await writeFile(new URL("./tools.json", import.meta.url), JSON.stringify(updated, null, 2) + "\n");
  } finally {
    await client.close();
  }
} catch {
  throw new Error("Catalog refresh failed. Check OAuth access and confirm the published tools are still available.");
}
