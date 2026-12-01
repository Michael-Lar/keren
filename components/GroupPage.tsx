import { notFound } from "next/navigation";
import { siteConfig, getPhotoBlur } from "@/content/portfolio.config";
import SquareTile from "./SquareTile";

/** Group landing page (/analog, /digital): one square tile per shoot, in config order. */
export default function GroupPage({ groupId }: { groupId: string }) {
  const group = siteConfig.groups.find((g) => g.id === groupId);
  if (!group) notFound();

  return (
    <main className="page">
      <header className="page-header">
        <h1 className="page-title">{group.title}</h1>
      </header>
      <div className="group-grid">
        {group.shoots.map((shoot, i) => (
          <SquareTile
            key={shoot.id}
            title={shoot.title}
            href={`/shoot/${shoot.id}`}
            coverImage={shoot.coverImage}
            blur={getPhotoBlur(shoot.coverImage)}
            index={i}
          />
        ))}
      </div>
    </main>
  );
}
