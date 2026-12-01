"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence } from "framer-motion";
import { type Photo } from "@/content/portfolio.config";
import Lightbox from "./Lightbox";

interface PhotoGridProps {
  photos: Photo[];
}

/**
 * Row-packing algorithm:
 * - Landscape always pairs with the next photo → 2-image row
 * - 2+ consecutive non-landscape photos → 3-image row
 * - Solo photo at end → full-width row
 * On phones (<600px) rows stack, so every photo is full width (see globals.css).
 */
function buildRows(photos: Photo[]): Photo[][] {
  const rows: Photo[][] = [];
  let i = 0;

  while (i < photos.length) {
    const current = photos[i];

    if (current.aspect === "4:3") {
      // Landscape: pair with one more
      if (i + 1 < photos.length) {
        rows.push([current, photos[i + 1]]);
        i += 2;
      } else {
        rows.push([current]);
        i += 1;
      }
    } else {
      // Portrait/square: count consecutive non-landscape (up to 3)
      let count = 1;
      while (
        i + count < photos.length &&
        photos[i + count].aspect !== "4:3" &&
        count < 3
      ) {
        count++;
      }

      if (count >= 2) {
        rows.push(photos.slice(i, i + count));
        i += count;
      } else {
        // Only 1 non-landscape before a landscape or end
        if (i + 1 < photos.length) {
          rows.push([current, photos[i + 1]]);
          i += 2;
        } else {
          rows.push([current]);
          i += 1;
        }
      }
    }
  }

  return rows;
}

/** Widest the grid gets: ShootPageClient caps at 1200px with 40px side padding. */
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
  className: string;
  style?: CSSProperties;
  onOpen: (index: number) => void;
}

function GridPhoto({ photo, index, sizes, className, style, onOpen }: GridPhotoProps) {
  const label = photo.caption || `Photo ${index + 1}`;
  return (
    <div
      className={className}
      style={style}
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
      <Image
        src={photo.src}
        alt={label}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        quality={85}
        loading={index < 6 ? "eager" : "lazy"}
        style={{ width: "100%", height: "auto", display: "block" }}
      />
    </div>
  );
}

export default function PhotoGrid({ photos }: PhotoGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lightbox = (
    <AnimatePresence>
      {lightboxIndex !== null && (
        <Lightbox photos={photos} initialIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </AnimatePresence>
  );

  // All-landscape shoots use a simple 2-col uniform grid
  if (photos.every((p) => p.aspect === "4:3")) {
    return (
      <>
        <div className="photo-grid-uniform" style={{ padding: "0.5rem 0 3rem" }}>
          {photos.map((photo, index) => (
            <GridPhoto
              key={photo.src}
              photo={photo}
              index={index}
              sizes={sizesFor(0.5, 479)}
              className="photo-grid-item"
              style={{ animationDelay: `${Math.min(index * 0.04, 0.4)}s` }}
              onOpen={setLightboxIndex}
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
  for (const row of buildRows(photos)) {
    rows.push(row.map((photo) => ({ photo, index: next++ })));
  }

  return (
    <>
      <div style={{ padding: "0.5rem 0 3rem", display: "flex", flexDirection: "column" }}>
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
                  className="photo-cell"
                  // Width share = aspect ratio, so every photo in a row is the same height
                  style={{ "--ratio": photo.ratio } as CSSProperties}
                  onOpen={setLightboxIndex}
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
