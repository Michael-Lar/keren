import { siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = siteConfig.name;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  // Portrait photo: crop toward the face rather than the middle
  return shareImage({ photo: siteConfig.bio.image, title: siteConfig.name, subtitle: "Bio", focus: "center 30%" });
}
