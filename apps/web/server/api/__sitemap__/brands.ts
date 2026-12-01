import type { SitemapUrlInput } from "#sitemap/types";
import { createSlug } from "@nimoura/utils";
import type { SitemapBrand } from "../../types/sitemap";
import { fetchAllPaginated, normalizeSitemapAssetUrl } from "../../utils/sitemap";

export default defineSitemapEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = config.public?.baseURL || "https://nimoura.ir";

  const brands = await fetchAllPaginated<SitemapBrand>(event, "/brands", {
    limit: 100,
    concurrency: 5,
  });

  const entries: SitemapUrlInput[] = [];
  const seen = new Set<string>();
  const now = new Date().toISOString();

  for (const brand of brands) {
    const brandSlug = brand.slug || createSlug(brand.name);
    if (!brandSlug) continue;

    const brandLoc = `/brand/${brandSlug}`;
    if (!seen.has(brandLoc)) {
      seen.add(brandLoc);
      const logoUrl = normalizeSitemapAssetUrl(brand.logo, siteUrl);
      entries.push({
        loc: brandLoc,
        changefreq: "weekly",
        priority: 0.7,
        lastmod: brand.updatedAt
          ? new Date(brand.updatedAt).toISOString()
          : now,
        ...(logoUrl ? { images: [{ loc: logoUrl, title: brand.name }] } : {}),
      });
    }

    for (const subBrand of brand.subBrands ?? []) {
      const subSlug = subBrand.slug || createSlug(subBrand.name);
      if (!subSlug) continue;
      const subLoc = `/brand/${brandSlug}/${subSlug}`;
      if (seen.has(subLoc)) continue;
      seen.add(subLoc);
      entries.push({
        loc: subLoc,
        changefreq: "weekly",
        priority: 0.6,
        lastmod: brand.updatedAt
          ? new Date(brand.updatedAt).toISOString()
          : now,
      });
    }
  }

  return entries;
});
