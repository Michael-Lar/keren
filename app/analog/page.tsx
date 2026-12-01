import TilePage from "@/components/TilePage";
import { entryHref, getGroup, siteConfig } from "@/content/portfolio.config";
import { listTitles, pageMeta } from "@/lib/seo";

const group = getGroup("analog");

export const metadata = pageMeta({
  title: group.title,
  description: `${group.title} photography by ${siteConfig.name}: ${listTitles(group.entries)}.`,
  path: "/analog",
});

export default function AnalogPage() {
  const tiles = group.entries.map((e) => ({ title: e.title, href: entryHref(group, e), coverImage: e.coverImage }));
  return <TilePage title={group.title} shape={group.tiles} tiles={tiles} />;
}
