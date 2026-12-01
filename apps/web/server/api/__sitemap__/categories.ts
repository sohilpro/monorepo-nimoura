import type { SitemapUrlInput } from "#sitemap/types";
import { categoryHref, decorateCategoryPaths } from "@nimoura/utils";
import { apiFetch } from "../../utils/apiFetch";
import {
  unwrapCollection,
  type CollectionResponse,
  type SitemapCategory,
} from "../../types/sitemap";

export default defineSitemapEventHandler(async (event) => {
  let response: CollectionResponse<SitemapCategory>;
  try {
    response = await apiFetch<CollectionResponse<SitemapCategory>>(
      event,
      "/categories/tree",
    );
  } catch (err) {
    console.error("[sitemap] Failed to fetch /categories/tree:", err);
    return [];
  }

  const roots = unwrapCollection<SitemapCategory>(response);
  const decorated = decorateCategoryPaths(roots) as SitemapCategory[];

  const categories: SitemapCategory[] = [];
  const collect = (nodes: SitemapCategory[]) => {
    for (const node of nodes) {
      categories.push(node);
      if (node.children?.length) collect(node.children);
    }
  };
  collect(decorated);

  const now = new Date().toISOString();
  const seen = new Set<string>();
  const entries: SitemapUrlInput[] = [];

  for (const category of categories) {
    const loc = categoryHref(category);
    if (!loc || seen.has(loc)) continue;
    seen.add(loc);
    entries.push({
      loc,
      changefreq: "weekly",
      priority: 0.8,
      lastmod: category.updatedAt
        ? new Date(category.updatedAt).toISOString()
        : now,
    });
  }

  return entries;
});
