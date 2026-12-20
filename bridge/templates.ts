import { z } from "zod";
import bundled from "./demo/templates.json" with { type: "json" };

const catalogUrl = "https://dreamboard.games/generated/catalog/templates-v1.json";
const image = z.string().regex(/^https:\/\/dreamboard\.games\/generated\/catalog\/[a-z0-9-]+\/[a-z0-9.-]+\.webp$/);
const link = z.url({ protocol: /^https$/ });
const text = z.string().min(1);
const template = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  version: z.int().positive(),
  title: text,
  category: text,
  description: z.string(),
  cardSize: text,
  cardCount: z.int().nonnegative(),
  sourceDigest: z.string().regex(/^[a-f0-9]{64}$/),
  coverUrl: image,
  previews: z.array(z.object({
    id: text, definitionId: text, instanceId: text, name: z.string(), cardType: text,
    frontUrl: image, backUrl: image,
  })).nonempty(),
  cardTypes: z.array(z.object({
    id: text, name: text, cardCount: z.int().nonnegative(),
    properties: z.array(z.object({ id: text, name: text, type: z.enum(["text", "image"]) })),
  })).nonempty(),
  credits: z.array(z.object({
    title: text, sourceUrl: link.optional(), licenseName: text, licenseUrl: link,
    creator: z.string().optional(), attributionText: z.string().optional(), modificationNotice: z.string().optional(),
  })),
});
const templates = z.array(template).refine(items => new Set(items.map(t => t.id)).size === items.length);
const catalog = z.object({ templates });
const fallback = templates.parse(bundled);

export function createTemplateReader() {
  let current = fallback;
  let refreshAt = 0;
  let pending: Promise<void> | undefined;
  let source = "Bundled templates";

  async function refresh() {
    try {
      // The request is identical for every visitor, regardless of their filters or template ID.
      const response = await fetch(catalogUrl, {
        credentials: "omit", redirect: "error", signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) throw new Error("Catalog unavailable");
      current = catalog.parse(await response.json()).templates;
      source = "Studio templates";
      refreshAt = Date.now() + 5 * 60_000;
    } catch {
      source = current === fallback ? "Bundled templates" : "Last available Studio templates";
      refreshAt = Date.now() + 30_000;
    }
  }

  return async () => {
    if (Date.now() >= refreshAt) {
      pending ??= refresh().finally(() => { pending = undefined; });
      await pending;
    }
    return { templates: current, source };
  };
}
