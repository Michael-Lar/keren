import { getGroup, siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = `Analog photography by ${siteConfig.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const group = getGroup("analog");
  return shareImage({ photo: group.entries[0].coverImage, title: group.title, subtitle: siteConfig.name });
}
