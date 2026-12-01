import type { SitemapUrlInput } from "#sitemap/types";
import type { SitemapArticle } from "../../types/sitemap";
import { fetchAllPaginated, normalizeSitemapAssetUrl } from "../../utils/sitemap";

export default defineSitemapEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = config.public?.baseURL || "https://nimoura.ir";

  const articles = await fetchAllPaginated<SitemapArticle>(
    event,
    "/magazine/articles",
    { limit: 50, concurrency: 3 },
  );

  const entries: SitemapUrlInput[] = [];
  const seen = new Set<string>();
  const now = new Date().toISOString();

  for (const article of articles) {
    if (!article.slug) continue;
    const loc = `/magazine/${article.slug}`;
    if (seen.has(loc)) continue;
    seen.add(loc);

    const coverUrl = normalizeSitemapAssetUrl(article.coverImage, siteUrl);
    const lastmodRaw = article.updatedAt ?? article.publishedAt;

    entries.push({
      loc,
      changefreq: "weekly",
      priority: 0.8,
      lastmod: lastmodRaw ? new Date(lastmodRaw).toISOString() : now,
      ...(coverUrl
        ? { images: [{ loc: coverUrl, title: article.title }] }
        : {}),
    });
  }

  return entries;
});
