import { siteConfig } from "@/content/portfolio.config";
import GroupPageContent from "@/components/GroupPageContent";

export const metadata = {
  title: `Analog — ${siteConfig.name}`,
};

export default function AnalogPage() {
  return <GroupPageContent groupId="analog" />;
}
