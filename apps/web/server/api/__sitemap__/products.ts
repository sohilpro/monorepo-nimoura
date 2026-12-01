import type { SitemapUrlInput } from "#sitemap/types";
import { createSlug } from "@nimoura/utils";
import type { SitemapProduct } from "../../types/sitemap";
import { fetchAllPaginated, normalizeSitemapAssetUrl } from "../../utils/sitemap";

export default defineSitemapEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = config.public?.baseURL || "https://nimoura.ir";

  const products = await fetchAllPaginated<SitemapProduct>(
    event,
    "/products/catalog",
    { limit: 100, concurrency: 5 },
  );

  const seen = new Set<string>();
  const entries: SitemapUrlInput[] = [];
  const now = new Date().toISOString();

  for (const product of products) {
    const slug = product.slug || createSlug(product.title);
    if (!slug) continue;

    const loc = `/product/${slug}`;
    if (seen.has(loc)) continue;
    seen.add(loc);

    const imageList: Array<{ loc: string; title?: string }> = [];
    const seenImages = new Set<string>();
    const addImage = (raw?: string | null) => {
      const normalized = normalizeSitemapAssetUrl(raw, siteUrl);
      if (normalized && !seenImages.has(normalized)) {
        seenImages.add(normalized);
        imageList.push({ loc: normalized, title: product.title });
      }
    };

    addImage(product.thumbnail);
    addImage(product.image);
    for (const img of product.images ?? []) {
      if (typeof img === "string") {
        addImage(img);
      } else if (img && typeof img === "object") {
        addImage(img.url ?? img.imageUrl ?? img.path);
      }
    }

    entries.push({
      loc,
      lastmod: product.updatedAt
        ? new Date(product.updatedAt).toISOString()
        : now,
      changefreq: "daily",
      priority: 0.9,
      ...(imageList.length ? { images: imageList.slice(0, 5) } : {}),
    });
  }

  return entries;
});
