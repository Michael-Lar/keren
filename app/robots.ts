import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/portfolio.config";

/** /robots.txt: allow everything and point crawlers at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
