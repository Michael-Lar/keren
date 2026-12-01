import { findShoot, getAllShoots, siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = `Photography by ${siteConfig.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Pre-render one preview per category at build time. */
export function generateStaticParams() {
  return getAllShoots().map((s) => ({ shootId: s.id }));
}

export default async function Image({ params }: { params: Promise<{ shootId: string }> }) {
  const { shootId } = await params;
  const { shoot, group, collection } = findShoot(shootId)!;
  return shareImage({
    photo: shoot.coverImage,
    title: shoot.title,
    subtitle: `${(collection ?? group).title} · ${siteConfig.name}`,
  });
}
