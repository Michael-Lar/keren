import Link from "next/link";
import FadeImage from "./FadeImage";

interface TileProps {
  title: string;
  href: string;
  coverImage: string;
  /** "square" (two per row) or "wide" (full-width rectangle). */
  shape: "square" | "wide";
  /** Position in the grid — staggers the entrance animation. */
  index: number;
  /** Blurred preview shown until the cover loads. */
  blur?: string;
}

/** Cover tile: zooms slightly on hover, title bottom-left. Styles: .tile in globals.css. */
export default function Tile({ title, href, coverImage, shape, index, blur }: TileProps) {
  return (
    <Link
      href={href}
      className={`tile tile-${shape}`}
      style={{ "--i": index, backgroundImage: blur && `url("${blur}")` } as React.CSSProperties}
    >
      <FadeImage
        src={coverImage}
        alt={title}
        fill
        sizes={shape === "wide" ? "(max-width: 1200px) 100vw, 1120px" : "(max-width: 767px) 100vw, 560px"}
        preload={index < 2}
      />
      <h2 className="tile-title">{title}</h2>
    </Link>
  );
}
