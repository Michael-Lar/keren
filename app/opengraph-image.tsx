import { siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = `${siteConfig.name}, ${siteConfig.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareImage({ photo: siteConfig.shareImage, title: siteConfig.name, subtitle: siteConfig.tagline });
}
