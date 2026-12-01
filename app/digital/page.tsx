import GroupPage from "@/components/GroupPage";
import { siteConfig } from "@/content/portfolio.config";
import { pageMeta } from "@/lib/seo";

const group = siteConfig.groups.find((g) => g.id === "digital")!;
const shootList = new Intl.ListFormat("en", { type: "conjunction" }).format(group.shoots.map((s) => s.title));

export const metadata = pageMeta({
  title: "Digital",
  description: `Digital photography by ${siteConfig.name}: ${shootList}.`,
  path: "/digital",
});

export default function DigitalPage() {
  return <GroupPage groupId="digital" />;
}
