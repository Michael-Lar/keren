"use client";

import { type CSSProperties } from "react";
import { AnimatePresence } from "framer-motion";
import { type Photo, type PhotoLayout } from "@/content/portfolio.config";
import { buildRows } from "@/lib/photo-layout";
import Lightbox from "./Lightbox";
import FadeImage from "./FadeImage";
import { usePhotoInUrl } from "./usePhotoInUrl";

interface PhotoGridProps {
  photos: Photo[];
  /** Per-shoot row tweaks from the config. */
  layout?: PhotoLayout;
}

/*
 * Photos are packed into rows (lib/photo-layout.ts); within a row each photo's
 * width share is its aspect ratio, so the row has one height and nothing is
 * cropped. On phones (<600px) rows stack and every photo is full width.
 */

/** Widest the grid gets: .page caps at 1200px with 40px side padding. */
const GRID_MAX = 1120;

/** `sizes` hint for a photo taking `share` (0–1) of the grid width on desktop. */
function sizesFor(share: number, mobileBreakpoint: number): string {
  const pct = Math.round(share * 100);
  return `(max-width: ${mobileBreakpoint}px) 100vw, (max-width: 1200px) ${pct}vw, ${Math.round(GRID_MAX * share)}px`;
}

interface GridPhotoProps {
  photo: Photo;
  index: number;
  sizes: string;
  style?: CSSProperties;
  onOpen: (index: number) => void;
}

function GridPhoto({ photo, index, sizes, style, onOpen }: GridPhotoProps) {
  const label = photo.caption || `Photo ${index + 1}`;
  return (
    <div
      className="photo-cell"
      // Blurred preview sits behind the photo until it fades in
      style={{ ...style, backgroundImage: `url("${photo.blur}")` }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${label}`}
      onClick={() => onOpen(index)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(index);
        }
      }}
    >
      <FadeImage
        src={photo.src}
        alt={label}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        quality={85}
        loading={index < 6 ? "eager" : "lazy"}
      />
    </div>
  );
}

export default function PhotoGrid({ photos, layout }: PhotoGridProps) {
  const { index: lightboxIndex, open, show, close } = usePhotoInUrl(photos.length);

  const lightbox = (
    <AnimatePresence>
      {lightboxIndex !== null && (
        <Lightbox photos={photos} initialIndex={lightboxIndex} onIndexChange={show} onClose={close} />
      )}
    </AnimatePresence>
  );

  // All-landscape shoots use a simple 2-col uniform grid (a single photo uses the full width instead)
  const uniform =
    photos.length > 1 && !layout?.soloLandscapes && !layout?.rows && !layout?.solo && photos.every((p) => p.aspect === "4:3");
  if (uniform) {
    return (
      <>
        <div className="photo-grid-uniform">
          {photos.map((photo, index) => (
            <GridPhoto
              key={photo.src}
              photo={photo}
              index={index}
              sizes={sizesFor(0.5, 479)}
              onOpen={open}
            />
          ))}
        </div>
        {lightbox}
      </>
    );
  }

  // Mixed-aspect shoots use the row-packing algorithm.
  // Track each photo's position in the original list so clicks open the right lightbox slide.
  const rows: { photo: Photo; index: number }[][] = [];
  let next = 0;
  for (const row of buildRows(photos, layout)) {
    rows.push(row.map((photo) => ({ photo, index: next++ })));
  }

  return (
    <>
      <div className="photo-grid">
        {rows.map((row, rowIdx) => {
          const rowRatio = row.reduce((sum, { photo }) => sum + photo.ratio, 0);
          return (
            <div key={rowIdx} className="photo-row">
              {row.map(({ photo, index }) => (
                <GridPhoto
                  key={photo.src}
                  photo={photo}
                  index={index}
                  sizes={sizesFor(photo.ratio / rowRatio, 599)}
                  // Width share = aspect ratio, so every photo in a row is the same height
                  style={{ "--ratio": photo.ratio } as CSSProperties}
                  onOpen={open}
                />
              ))}
            </div>
          );
        })}
      </div>
      {lightbox}
    </>
  );
}
