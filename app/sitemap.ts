import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/portfolio.config";

/** /sitemap.xml: every page, so search engines find all categories. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    ...siteConfig.groups.map((g) => ({ path: `/${g.id}`, priority: 0.8 })),
    ...siteConfig.groups.flatMap((g) => g.shoots.map((s) => ({ path: `/shoot/${s.id}`, priority: 0.7 }))),
    { path: "/bio", priority: 0.6 },
  ];
  const lastModified = new Date();
  return pages.map(({ path, priority }) => ({ url: `${siteConfig.url}${path}`, lastModified, priority }));
}
