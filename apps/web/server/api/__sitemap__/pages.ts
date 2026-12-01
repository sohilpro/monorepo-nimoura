import type { SitemapUrlInput } from "#sitemap/types";

export default defineSitemapEventHandler(() => {
  const now = new Date().toISOString();
  return [
    { loc: "/", changefreq: "daily", priority: 1.0, lastmod: now },
    { loc: "/products", changefreq: "daily", priority: 0.9, lastmod: now },
    { loc: "/products/amazing", changefreq: "daily", priority: 0.9, lastmod: now },
    { loc: "/products/newest", changefreq: "daily", priority: 0.9, lastmod: now },
    { loc: "/products/best-seller", changefreq: "daily", priority: 0.9, lastmod: now },
    { loc: "/magazine", changefreq: "daily", priority: 0.8, lastmod: now },
    { loc: "/videos", changefreq: "weekly", priority: 0.7, lastmod: now },
    { loc: "/about-us", changefreq: "monthly", priority: 0.6 },
    { loc: "/contact-us", changefreq: "monthly", priority: 0.6 },
    { loc: "/faq", changefreq: "monthly", priority: 0.6 },
    { loc: "/rules", changefreq: "monthly", priority: 0.5 },
    { loc: "/shipping-pay", changefreq: "monthly", priority: 0.6 },
    { loc: "/return-policy", changefreq: "monthly", priority: 0.6 },
  ] satisfies SitemapUrlInput[];
});
