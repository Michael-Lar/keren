import { siteConfig, getShootById, getGroupForShoot } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = "Photography by Keren Lifschitz";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Pre-render one preview per category at build time. */
export function generateStaticParams() {
  return siteConfig.groups.flatMap((g) => g.shoots.map((s) => ({ shootId: s.id })));
}

export default async function Image({ params }: { params: Promise<{ shootId: string }> }) {
  const { shootId } = await params;
  const shoot = getShootById(shootId)!;
  const group = getGroupForShoot(shootId)!;
  return shareImage({
    photo: shoot.coverImage,
    title: shoot.title,
    subtitle: `${group.title} · ${siteConfig.name}`,
  });
}
