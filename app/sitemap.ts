import type { MetadataRoute } from "next";
import { getAllCollections, getAllShoots, siteConfig } from "@/content/portfolio.config";

/** /sitemap.xml: every page, so search engines find all categories. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    ...siteConfig.groups.map((g) => ({ path: `/${g.id}`, priority: 0.8 })),
    ...getAllCollections().map(({ group, collection }) => ({ path: `/${group.id}/${collection.id}`, priority: 0.8 })),
    ...getAllShoots().map((s) => ({ path: `/shoot/${s.id}`, priority: 0.7 })),
    { path: "/bio", priority: 0.6 },
  ];
  const lastModified = new Date();
  return pages.map(({ path, priority }) => ({ url: `${siteConfig.url}${path}`, lastModified, priority }));
}
