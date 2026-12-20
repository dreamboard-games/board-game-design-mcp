import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import catalog from "./tools.json" with { type: "json" };
import type { createTemplateReader } from "./templates.ts";
import guides from "./demo/guides.json" with { type: "json" };

const validator = new AjvJsonSchemaValidator();
function inputs<T>(name: string) {
  const inputSchema: Record<string, unknown> = catalog.find(tool => tool.name === name)!.inputSchema;
  return validator.getValidator<T>({ ...inputSchema, type: "object", additionalProperties: false });
}
const listInput = inputs<{ filters?: { values: string[] }[] }>("list_templates");
const templateInput = inputs<{ template_id: string }>("read_template");
const guideInput = inputs<{ topic?: string; operation?: string }>("read_guide");

// Keep operation help in sync with the actual input schemas shipped in this release.
type Operation = { description: string; properties: { op: { enum: string[] } } };
const operations = new Map<string, { tool: string; schemas: Operation[] }>([
  ["design", {
    tool: "update_table_setup",
    schemas: catalog.find(t => t.name === "update_table_setup")!.inputSchema.properties.changes!.items.oneOf,
  }],
  ["cards", {
    tool: "update_card",
    schemas: catalog.find(t => t.name === "update_card")!.inputSchema.properties.edits!.items.properties.operations.items.oneOf,
  }],
  ["card-types", {
    tool: "update_card_type_template",
    schemas: catalog.find(t => t.name === "update_card_type_template")!.inputSchema.properties.edit!.properties.operations!.items.oneOf,
  }],
]);

function result(data: Record<string, unknown>, text = JSON.stringify(data)): CallToolResult {
  return { content: [{ type: "text", text }], structuredContent: data };
}

export function failure(text: string): CallToolResult {
  return { isError: true, content: [{ type: "text", text }] };
}

function guide(args: unknown) {
  const input = guideInput(args);
  if (!input.valid) return failure("Use read_guide with {} for available topics.");
  const { topic, operation } = input.data;
  if (!topic) {
    if (operation !== undefined) return failure("Supply a topic with the operation.");
    const topics = guides.map(({ topic, description }) => ({
      topic, description, operationCount: operations.get(topic)?.schemas.length ?? 0,
    }));
    return result({ topics }, topics.map(t => `${t.topic} — ${t.description}`).join("\n"));
  }
  const overview = guides.find(g => g.topic === topic)!;
  const section = operations.get(topic);
  const entries = section?.schemas.map(schema => ({
    operation: schema.properties.op.enum[0], purpose: schema.description, schema,
  })) ?? [];
  if (operation !== undefined) {
    const entry = entries.find(item => item.operation === operation);
    if (!entry) return failure("Unknown operation for this topic. Omit operation to see available choices.");
    return result(entry.schema, `${section!.tool} — ${JSON.stringify(entry.schema)}`);
  }
  const groups = section ? [{
    intent: overview.description, tool: section.tool,
    operations: entries.map(({ operation, purpose }) => ({ operation, purpose })),
  }] : [];
  const index = entries.map(item => `- ${item.operation} — ${item.purpose}`).join("\n");
  return result({ ...overview, groups }, [overview.guide, index].filter(Boolean).join("\n\n"));
}

export async function demoCall(
  name: string,
  args: Record<string, unknown>,
  readTemplates: ReturnType<typeof createTemplateReader>,
): Promise<CallToolResult | undefined> {
  switch (name) {
    case "list_templates": {
      const input = listInput(args);
      if (!input.valid) return failure("Use category filters with nonempty values from the category list, or {} for all templates.");
      const { filters = [] } = input.data;
      const { templates, source } = await readTemplates();
      const categories = new Set(templates.map(t => t.category));
      if (filters.some(f => f.values.some(value => !categories.has(value)))) {
        return failure("Unknown category. Call list_templates with {} to see current categories.");
      }
      const matches = templates
        .filter(t => filters.every(f => f.values.includes(t.category)))
        .map(({ id, title, category, cardCount, coverUrl, description, cardTypes, previews }) => ({
          id, title, category, cardCount, coverUrl, description,
          cardTypeNames: [...new Set(cardTypes.map(type => type.name))],
          exampleCardNames: [...new Set(previews.map(card => card.name))],
        }));
      const text = matches.map(t =>
        `- [${t.title}](${t.coverUrl}) — ${t.category}, ${t.cardCount} cards. ID \`${t.id}\`. ${t.description}`,
      );
      return result({ templates: matches }, matches.length
        ? [`${source} · Use read_template with a template_id for previews and credits.`, ...text].join("\n")
        : `${source} · No templates matched. Try fewer filters or use {} to browse the whole catalog.`);
    }
    case "read_template": {
      const input = templateInput(args);
      if (!input.valid) return failure("Supply a template_id from list_templates.");
      const { templates, source } = await readTemplates();
      const template = templates.find(t => t.id === input.data.template_id);
      if (!template) return failure(`${source} do not include this ID. Use a template_id from list_templates.`);
      return result(template, `${source}\n${JSON.stringify(template)}`);
    }
    case "read_guide":
      return guide(args);
  }
}
