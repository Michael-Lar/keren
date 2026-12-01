import { notFound } from "next/navigation";
import TilePage from "@/components/TilePage";
import { findCollection, getAllCollections, siteConfig } from "@/content/portfolio.config";
import { listTitles, pageMeta } from "@/lib/seo";

interface Props {
  params: Promise<{ groupId: string; collectionId: string }>;
}

/** Collection page, e.g. /digital/projects: one tile per project. Only configured collections exist. */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCollections().map(({ group, collection }) => ({ groupId: group.id, collectionId: collection.id }));
}

export async function generateMetadata({ params }: Props) {
  const { groupId, collectionId } = await params;
  const found = findCollection(groupId, collectionId);
  if (!found) return {};
  const { group, collection } = found;
  return pageMeta({
    title: `${collection.title} · ${group.title}`,
    description: `${collection.title} by ${siteConfig.name}: ${listTitles(collection.shoots)}.`,
    path: `/${group.id}/${collection.id}`,
  });
}

export default async function CollectionPage({ params }: Props) {
  const { groupId, collectionId } = await params;
  const found = findCollection(groupId, collectionId);
  if (!found) notFound();
  const { group, collection } = found;

  const tiles = collection.shoots.map((s) => ({ title: s.title, href: `/shoot/${s.id}`, coverImage: s.coverImage }));
  return (
    <TilePage
      title={collection.title}
      shape={group.tiles}
      tiles={tiles}
      back={{ href: `/${group.id}`, label: group.title }}
    />
  );
}
