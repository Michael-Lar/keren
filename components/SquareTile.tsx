import Link from "next/link";
import FadeImage from "./FadeImage";

interface SquareTileProps {
  title: string;
  href: string;
  coverImage: string;
  /** Position in the grid — staggers the entrance animation. */
  index: number;
  /** Blurred preview shown until the cover loads. */
  blur?: string;
}

/** Square cover tile: zooms slightly on hover, title bottom-left. Styles: .tile in globals.css. */
export default function SquareTile({ title, href, coverImage, index, blur }: SquareTileProps) {
  return (
    <Link
      href={href}
      className="tile"
      style={{ "--i": index, backgroundImage: blur && `url("${blur}")` } as React.CSSProperties}
    >
      <FadeImage
        src={coverImage}
        alt={title}
        fill
        sizes="(max-width: 767px) 100vw, 560px"
        preload={index < 2}
      />
      <h2 className="tile-title">{title}</h2>
    </Link>
  );
}
