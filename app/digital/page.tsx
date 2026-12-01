import { siteConfig } from "@/content/portfolio.config";
import GroupPageContent from "@/components/GroupPageContent";

export const metadata = {
  title: `Digital — ${siteConfig.name}`,
};

export default function DigitalPage() {
  return <GroupPageContent groupId="digital" />;
}
