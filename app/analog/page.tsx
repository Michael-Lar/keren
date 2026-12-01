import GroupPage from "@/components/GroupPage";
import { siteConfig } from "@/content/portfolio.config";
import { pageMeta } from "@/lib/seo";

const group = siteConfig.groups.find((g) => g.id === "analog")!;
const shootList = new Intl.ListFormat("en", { type: "conjunction" }).format(group.shoots.map((s) => s.title));

export const metadata = pageMeta({
  title: "Analog",
  description: `Analog photography by ${siteConfig.name}: ${shootList}.`,
  path: "/analog",
});

export default function AnalogPage() {
  return <GroupPage groupId="analog" />;
}
