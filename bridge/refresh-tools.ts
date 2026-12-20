import { writeFile } from "node:fs/promises";
import { connectDreamboard } from "./bridge.ts";
import catalog from "./tools.json" with { type: "json" };

// Keep nested field help usable in hosts that only expose bridge tools.
function bridgeDescription(key: string, value: unknown) {
  if (key !== "description" || typeof value !== "string") return value;
  return value
    .replaceAll("a search_icons icon", "a Studio catalog icon")
    .replaceAll("from search_icons", "from the Studio icon catalog")
    .replaceAll("Staged image from stage_artwork: a still PNG, JPEG or WebP.", "Still PNG, JPEG or WebP staged through the hosted connector.")
    .replaceAll("staged with stage_artwork", "staged through the hosted connector")
    .replaceAll("Use delete_cards to remove it from the project.", "Remove cards in Studio.");
}

const token = process.env.DREAMBOARD_ACCESS_TOKEN?.trim();
if (!token) throw new Error("Refreshing the catalog requires a Dreamboard OAuth access token.");

try {
  const client = await connectDreamboard(token);
  try {
    const { tools, nextCursor } = await client.listTools();
    if (nextCursor) throw new Error("Incomplete tool list");
    // Only refresh published names and portable fields. Never copy host metadata.
    const updated = catalog.map(({ name, description, inputSchema: published }) => {
      const tool = tools.find(item => item.name === name);
      if (!tool?.description || !tool.annotations?.title) throw new Error("Incomplete descriptor");
      const { annotations } = tool;
      // Category names change with the public catalog, independent of bridge releases.
      const inputSchema = name === "list_templates" ? published : tool.inputSchema;
      return { name, title: annotations.title, description, inputSchema, annotations };
    });
    await writeFile(new URL("./tools.json", import.meta.url), JSON.stringify(updated, bridgeDescription, 2) + "\n");
  } finally {
    await client.close();
  }
} catch {
  throw new Error("Catalog refresh failed. Check OAuth access and confirm the published tools are still available.");
}
