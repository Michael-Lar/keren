import { notFound } from "next/navigation";
import { siteConfig, getShootById, getGroupForShoot } from "@/content/portfolio.config";
import BackLink from "@/components/BackLink";
import PhotoGrid from "@/components/PhotoGrid";
import { pageMeta } from "@/lib/seo";

interface Props {
  params: Promise<{ shootId: string }>;
}

/** Shoot page — /shoot/[shootId]: photo grid for one category; click a photo for the lightbox. */
export function generateStaticParams() {
  return siteConfig.groups.flatMap((g) => g.shoots.map((s) => ({ shootId: s.id })));
}

export async function generateMetadata({ params }: Props) {
  const { shootId } = await params;
  const shoot = getShootById(shootId);
  const group = getGroupForShoot(shootId);
  if (!shoot || !group) return {};
  return pageMeta({
    title: `${shoot.title} · ${group.title}`,
    description: `${shoot.title}: ${group.title.toLowerCase()} photography by ${siteConfig.name}. ${shoot.photos.length} photographs.`,
    path: `/shoot/${shoot.id}`,
  });
}

export default async function ShootPage({ params }: Props) {
  const { shootId } = await params;
  const shoot = getShootById(shootId);
  const group = getGroupForShoot(shootId);
  if (!shoot || !group) notFound();

  const count = shoot.photos.length;

  return (
    <main className="page">
      <BackLink href={`/${group.id}`} label={group.title} />
      <header className="page-header">
        <h1 className="page-title">{shoot.title}</h1>
        <span className="label">
          {count} {count === 1 ? "photo" : "photos"}
        </span>
      </header>
      <PhotoGrid photos={shoot.photos} layout={shoot.layout} />
    </main>
  );
}
