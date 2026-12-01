import { notFound } from "next/navigation";
import { findShoot, getAllShoots, getNextShoot, siteConfig } from "@/content/portfolio.config";
import BackLink from "@/components/BackLink";
import NextLink from "@/components/NextLink";
import PhotoGrid from "@/components/PhotoGrid";
import { pageMeta } from "@/lib/seo";

interface Props {
  params: Promise<{ shootId: string }>;
}

/** Shoot page — /shoot/[shootId]: photo grid for one category; click a photo for the lightbox. */
export function generateStaticParams() {
  return getAllShoots().map((s) => ({ shootId: s.id }));
}

export async function generateMetadata({ params }: Props) {
  const { shootId } = await params;
  const found = findShoot(shootId);
  if (!found) return {};
  const { shoot, group, collection } = found;
  const parent = collection ?? group;
  return pageMeta({
    title: `${shoot.title} · ${parent.title}`,
    description: `${shoot.title}: ${group.title.toLowerCase()} photography by ${siteConfig.name}. ${shoot.photos.length} ${shoot.photos.length === 1 ? "photograph" : "photographs"}.`,
    path: `/shoot/${shoot.id}`,
  });
}

export default async function ShootPage({ params }: Props) {
  const { shootId } = await params;
  const found = findShoot(shootId);
  if (!found) notFound();
  const { shoot, group, collection } = found;

  // Back goes one level up: the collection page if the shoot is inside one
  const back = collection
    ? { href: `/${group.id}/${collection.id}`, label: collection.title }
    : { href: `/${group.id}`, label: group.title };
  const count = shoot.photos.length;
  const next = getNextShoot(shoot.id);

  return (
    <main className="page">
      <BackLink {...back} />
      <header className="page-header">
        <h1 className="page-title">{shoot.title}</h1>
        <span className="label">
          {count} {count === 1 ? "photo" : "photos"}
        </span>
      </header>
      <PhotoGrid photos={shoot.photos} layout={shoot.layout} />
      {shoot.link && (
        <a href={shoot.link.href} target="_blank" rel="noopener noreferrer" className="link shoot-link">
          {shoot.link.label}
        </a>
      )}
      {next && <NextLink href={`/shoot/${next.id}`} title={next.title} />}
    </main>
  );
}
