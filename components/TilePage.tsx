import { getPhotoBlur } from "@/content/portfolio.config";
import BackLink from "./BackLink";
import Tile from "./Tile";

interface TilePageProps {
  title: string;
  shape: "square" | "wide";
  tiles: { title: string; href: string; coverImage: string }[];
  /** Shown above the title on nested pages, e.g. back to Digital. */
  back?: { href: string; label: string };
}

/** A page of cover tiles: the group pages (/analog, /digital) and collections (/digital/projects). */
export default function TilePage({ title, shape, tiles, back }: TilePageProps) {
  return (
    <main className="page">
      {back && <BackLink href={back.href} label={back.label} />}
      <header className="page-header">
        <h1 className="page-title">{title}</h1>
      </header>
      <div className={`tile-grid tile-grid-${shape}`}>
        {tiles.map((tile, i) => (
          <Tile key={tile.href} {...tile} shape={shape} index={i} blur={getPhotoBlur(tile.coverImage)} />
        ))}
      </div>
    </main>
  );
}
