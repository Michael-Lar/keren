import TilePage from "@/components/TilePage";
import { entryHref, getGroup, siteConfig } from "@/content/portfolio.config";
import { listTitles, pageMeta } from "@/lib/seo";

const group = getGroup("digital");

export const metadata = pageMeta({
  title: group.title,
  description: `${group.title} photography by ${siteConfig.name}: ${listTitles(group.entries)}.`,
  path: "/digital",
});

export default function DigitalPage() {
  const tiles = group.entries.map((e) => ({ title: e.title, href: entryHref(group, e), coverImage: e.coverImage }));
  return <TilePage title={group.title} shape={group.tiles} tiles={tiles} />;
}
