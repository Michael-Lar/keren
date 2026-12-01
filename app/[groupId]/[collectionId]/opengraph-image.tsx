import { findCollection, getAllCollections, siteConfig } from "@/content/portfolio.config";
import { OG_SIZE, shareImage } from "@/lib/og";

export const alt = `Photography by ${siteConfig.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllCollections().map(({ group, collection }) => ({ groupId: group.id, collectionId: collection.id }));
}

export default async function Image({ params }: { params: Promise<{ groupId: string; collectionId: string }> }) {
  const { groupId, collectionId } = await params;
  const { group, collection } = findCollection(groupId, collectionId)!;
  return shareImage({ photo: collection.coverImage, title: collection.title, subtitle: `${group.title} · ${siteConfig.name}` });
}
