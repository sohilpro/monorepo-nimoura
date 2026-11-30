import type { SitemapUrlInput } from "#sitemap/types";
import { categoryHref, decorateCategoryPaths } from "@nimoura/utils";
import { apiFetch } from "../../utils/apiFetch";
import { unwrapCollection, type SitemapCategory } from "../../types/sitemap";

export default defineSitemapEventHandler(async (event) => {
  const response = await apiFetch(event, "/categories/tree");

  const roots = unwrapCollection<SitemapCategory>(response as never);
  const decorated = decorateCategoryPaths(roots) as SitemapCategory[];

  const categories: SitemapCategory[] = [];
  const collect = (nodes: SitemapCategory[]) => {
    for (const node of nodes) {
      categories.push(node);
      if (node.children?.length) collect(node.children);
    }
  };
  collect(decorated);

  return categories.map((category) => ({
    loc: categoryHref(category),
    changefreq: "weekly",
    priority: 0.8,
    lastmod: category.updatedAt || new Date().toISOString(),
  })) satisfies SitemapUrlInput[];
});
