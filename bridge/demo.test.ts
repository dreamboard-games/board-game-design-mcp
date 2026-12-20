import { expect, test } from "vitest";
import { demoCall } from "./demo.ts";
import catalog from "./tools.json" with { type: "json" };
import templates from "./demo/templates.json" with { type: "json" };
import guides from "./demo/guides.json" with { type: "json" };

test("each public summary opens a template with public previews and its original credits", () => {
  const list = demoCall("list_templates", {})!.structuredContent!;
  expect(new Set(templates.map(t => t.id)).size).toBe(templates.length);
  expect(list.templates).toHaveLength(templates.length);
  for (const template of templates) {
    const { id, cardCount, category, previews, coverUrl, sourceDigest, credits } = template;
    expect(list.templates).toContainEqual(expect.objectContaining({ id, cardCount, category, coverUrl }));
    expect(demoCall("read_template", { template_id: id })?.structuredContent).toEqual(template);
    expect(sourceDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(previews).toHaveLength(cardCount);
    for (const url of [coverUrl, ...previews.flatMap(p => [p.frontUrl, p.backUrl])]) {
      expect(url).toMatch(/^https:\/\/dreamboard\.games\/generated\/catalog\/[\w./-]+\.webp$/);
    }
    for (const credit of credits) {
      if (credit.sourceUrl) expect(credit.sourceUrl).toMatch(
        /^https:\/\/(commons\.wikimedia\.org|github\.com\/(CaptExcellent|game-icons)|kenney\.nl|opengameart\.org|www\.peppercarrot\.com)\//,
      );
    }
  }
});

test("category values match with OR and filters combine with AND", () => {
  const either = { field: "category", values: ["Trick-taking", "Hidden Roles"] };
  const one = { field: "category", values: ["Hidden Roles"] };
  const list = (...filters: typeof one[]) => demoCall("list_templates", { filters })?.structuredContent?.templates;
  expect(list(either)).toEqual([
    expect.objectContaining({ id: "kitbitz-creatures" }),
    expect.objectContaining({ id: "flare-portraits" }),
  ]);
  expect(list(either, one)).toEqual(list(one));
  expect(list(one, { field: "category", values: ["Drafting"] })).toEqual([]);
});

test("guide topics match the catalog and expose the bridge's operation schemas", () => {
  const topics = catalog.find(t => t.name === "read_guide")!.inputSchema.properties.topic!.enum;
  expect(guides.map(g => g.topic)).toEqual(topics);
  const index = demoCall("read_guide", {})!.structuredContent!;
  expect(index.topics).toHaveLength(topics.length);
  for (const topic of topics) {
    expect(demoCall("read_guide", { topic })?.structuredContent).toMatchObject({ topic, guide: expect.any(String) });
  }
  for (const [topic, tool, operation] of [
    ["design", "update_table_setup", "put_counter"],
    ["card-types", "update_card_type_template", "rename_property"],
    ["cards", "update_card", "add_label"],
  ]) {
    expect(demoCall("read_guide", { topic })?.structuredContent?.groups).toMatchObject([{ tool }]);
    expect(demoCall("read_guide", { topic, operation })?.structuredContent).toMatchObject({
      properties: { op: { enum: [operation] } },
    });
  }
});

test.each([
  ["list_templates", { filters: [{ field: "category", values: [] }] }],
  ["list_templates", { filters: [{ field: "category", values: ["unknown"] }] }],
  ["list_templates", { filters: [{ field: "title", values: ["Drafting"] }] }],
  ["read_template", {}],
  ["read_template", { template_id: "../tools.json" }],
  ["read_guide", { topic: "unknown" }],
  ["read_guide", { operation: "put_counter" }],
  ["read_guide", { topic: "cards", operation: "put_counter" }],
] as const)("invalid %s arguments return actionable errors", (name, args) => {
  expect(demoCall(name, args)).toMatchObject({ isError: true, content: [{ type: "text", text: expect.any(String) }] });
});

test("descriptions avoid directing users to unavailable hosted tools", () => {
  const hostedOnly = /\b(show_templates|duplicate_card_type|read_sync_status|show_projects|import_cards|restore_project_before_edit|search_icons|stage_artwork|delete_cards)\b/;
  expect(JSON.stringify(catalog).match(hostedOnly)?.[0]).toBeUndefined();
});
