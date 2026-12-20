import { afterEach, expect, test, vi } from "vitest";
import { demoCall } from "./demo.ts";
import { createTemplateReader } from "./templates.ts";
import catalog from "./tools.json" with { type: "json" };
import templates from "./demo/templates.json" with { type: "json" };
import guides from "./demo/guides.json" with { type: "json" };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function offline() {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
  const reader = createTemplateReader();
  return async (name: string, args: Record<string, unknown>) => (await demoCall(name, args, reader))!;
}

test("each public summary opens a template with public previews and its original credits", async () => {
  const call = offline();
  const list = (await call("list_templates", {})).structuredContent!;
  expect(new Set(templates.map(t => t.id)).size).toBe(templates.length);
  expect(list.templates).toHaveLength(templates.length);
  for (const template of templates) {
    const { id, cardCount, category, previews, coverUrl, sourceDigest, credits } = template;
    expect(list.templates).toContainEqual(expect.objectContaining({ id, cardCount, category, coverUrl }));
    expect((await call("read_template", { template_id: id })).structuredContent).toEqual(template);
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

test("category values match with OR and filters combine with AND", async () => {
  const call = offline();
  const either = { field: "category", values: ["Trick-taking", "Hidden Roles"] };
  const one = { field: "category", values: ["Hidden Roles"] };
  const list = async (...filters: typeof one[]) => (await call("list_templates", { filters })).structuredContent?.templates;
  expect(await list(either)).toEqual([
    expect.objectContaining({ id: "kitbitz-creatures" }),
    expect.objectContaining({ id: "flare-portraits" }),
  ]);
  expect(await list(either, one)).toEqual(await list(one));
  expect(await list(one, { field: "category", values: ["Drafting"] })).toEqual([]);
});

test("guide topics match the catalog and expose the bridge's operation schemas", async () => {
  const call = offline();
  const topics = catalog.find(t => t.name === "read_guide")!.inputSchema.properties.topic!.enum;
  expect(guides.map(g => g.topic)).toEqual(topics);
  const index = (await call("read_guide", {})).structuredContent!;
  expect(index.topics).toHaveLength(topics.length);
  for (const topic of topics) {
    expect((await call("read_guide", { topic })).structuredContent).toMatchObject({ topic, guide: expect.any(String) });
  }
  for (const [topic, tool, operation] of [
    ["design", "update_table_setup", "put_counter"],
    ["card-types", "update_card_type_template", "rename_property"],
    ["cards", "update_card", "add_label"],
  ]) {
    expect((await call("read_guide", { topic })).structuredContent?.groups).toMatchObject([{ tool }]);
    expect((await call("read_guide", { topic, operation })).structuredContent).toMatchObject({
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
] as const)("invalid %s arguments return actionable errors", async (name, args) => {
  expect(await offline()(name, args)).toMatchObject({ isError: true, content: [{ type: "text", text: expect.any(String) }] });
});

test("descriptions avoid directing users to unavailable hosted tools", () => {
  const hostedOnly = /\b(show_templates|duplicate_card_type|read_sync_status|show_projects|import_cards|restore_project_before_edit|search_icons|stage_artwork|delete_cards)\b/;
  expect(JSON.stringify(catalog).match(hostedOnly)?.[0]).toBeUndefined();
});

test("one running bridge picks up new, changed and withdrawn templates and categories", async () => {
  vi.useFakeTimers();
  const reader = createTemplateReader();
  const original = templates[0];
  const changed = { ...original, title: "Revised deck", sourceDigest: "a".repeat(64) };
  const added = { ...original, id: "new-deck", category: "New category" };
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ templates }))
    .mockResolvedValueOnce(Response.json({ templates: [changed, added] }));
  vi.stubGlobal("fetch", fetch);
  const details = (template_id: string) => demoCall("read_template", { template_id }, reader);
  const [first, second] = await Promise.all([details(original.id), details(templates[1].id)]);
  expect(first?.structuredContent).toEqual(original);
  expect(second?.structuredContent).toEqual(templates[1]);
  expect(fetch).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(5 * 60_000);
  const list = await demoCall("list_templates", { filters: [{ field: "category", values: [added.category] }] }, reader);
  expect(list?.structuredContent?.templates).toEqual([expect.objectContaining({ id: added.id })]);
  expect((await details(original.id))?.structuredContent).toEqual(changed);
  expect((await details(templates[1].id))?.isError).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("a failed refresh preserves the last valid catalog, then recovers", async () => {
  vi.useFakeTimers();
  const reader = createTemplateReader();
  const deck = { ...templates[0], id: "live-deck" };
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ templates: [deck] }))
    .mockResolvedValueOnce(Response.json({ templates: [{ ...deck, coverUrl: "https://example.org/cover.webp" }] }))
    .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
    .mockResolvedValueOnce(Response.json({ templates: [] }));
  vi.stubGlobal("fetch", fetch);
  expect((await reader()).templates).toEqual(templates);
  vi.advanceTimersByTime(30_000);
  expect((await reader()).templates).toEqual([deck]);
  vi.advanceTimersByTime(5 * 60_000);
  expect(await reader()).toEqual({ templates: [deck], source: "Last available Studio templates" });
  vi.advanceTimersByTime(30_000);
  expect((await reader()).templates).toEqual([deck]);
  vi.advanceTimersByTime(30_000);
  expect((await reader()).templates).toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(5);
});
