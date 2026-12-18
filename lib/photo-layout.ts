import type { Photo, PhotoLayout } from "@/content/portfolio.config";

const isLandscape = (p: Photo) => p.aspect === "4:3";

/** Split `items` into as few rows of at most `max` as possible, sized as evenly as possible (4 → 2+2, 5 → 3+2). */
function splitEvenly<T>(items: T[], max: number): T[][] {
  const count = Math.ceil(items.length / max);
  const base = Math.floor(items.length / count);
  const extra = items.length % count;
  const rows: T[][] = [];
  let i = 0;
  for (let r = 0; r < count; r++) {
    const size = base + (r < extra ? 1 : 0);
    rows.push(items.slice(i, i + size));
    i += size;
  }
  return rows;
}

/** Rows given by photo number, or null if they no longer match the photos exactly. */
function explicitRows(photos: Photo[], rows: number[][]): Photo[][] | null {
  const numbers = rows.flat();
  const fits = numbers.length === photos.length && numbers.every((n, i) => n === i + 1);
  if (!fits) {
    console.warn(`photo-layout: "rows" lists ${numbers.length} photos but the album has ${photos.length}; using the automatic layout.`);
    return null;
  }
  return rows.map((row) => row.map((n) => photos[n - 1]));
}

/** Listed photo numbers on their own rows; everything else in pairs, in order. */
function soloAndPairs(photos: Photo[], solo: number[]): Photo[][] {
  const rows: Photo[][] = [];
  let pending: Photo[] = [];
  const flush = () => {
    for (let i = 0; i < pending.length; i += 2) rows.push(pending.slice(i, i + 2));
    pending = [];
  };
  photos.forEach((photo, i) => {
    if (solo.includes(i + 1)) {
      flush();
      rows.push([photo]);
    } else {
      pending.push(photo);
    }
  });
  flush();
  return rows;
}

/**
 * Row-packing for a shoot's photo grid. Photos in a row are scaled to share one
 * height (see PhotoGrid), so no photo is ever cropped.
 *
 * Default:
 * - a landscape shares a row with the photo after it
 * - consecutive portrait/square photos share rows of up to `perRow` (3), split evenly
 * - a lone portrait/square pairs with the landscape after it
 * - a photo left over at the end gets the full width
 *
 * `soloLandscapes`: every landscape gets its own full-width row instead.
 * `rows`: exact rows by photo number, used as long as they still match the album.
 * `solo`: these photo numbers get their own row; all others go in pairs.
 */
export function buildRows(
  photos: Photo[],
  { soloLandscapes = false, perRow = 3, rows: fixed, solo }: PhotoLayout = {}
): Photo[][] {
  const exact = fixed && explicitRows(photos, fixed);
  if (exact) return exact;
  if (solo) return soloAndPairs(photos, solo);

  const rows: Photo[][] = [];
  let i = 0;

  while (i < photos.length) {
    const current = photos[i];

    if (isLandscape(current)) {
      const pairWithNext = !soloLandscapes && i + 1 < photos.length;
      rows.push(pairWithNext ? [current, photos[i + 1]] : [current]);
      i += pairWithNext ? 2 : 1;
      continue;
    }

    // A run of consecutive portrait/square photos
    let end = i;
    while (end < photos.length && !isLandscape(photos[end])) end++;
    const run = photos.slice(i, end);

    if (run.length === 1 && !soloLandscapes && end < photos.length) {
      rows.push([current, photos[end]]); // lone portrait + the landscape after it
      i = end + 1;
    } else {
      rows.push(...splitEvenly(run, perRow));
      i = end;
    }
  }

  return rows;
}
