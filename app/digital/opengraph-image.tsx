import { siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = `Digital photography by ${siteConfig.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const group = siteConfig.groups.find((g) => g.id === "digital")!;
  return shareImage({ photo: group.shoots[0].coverImage, title: group.title, subtitle: siteConfig.name });
}
