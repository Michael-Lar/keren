/**
 * Homepage slideshow photo picking, shared by the server (which picks the
 * opening photo for each visit) and the browser (which orders the rest).
 */

export interface HeroPhoto {
  src: string;
  /** width / height */
  ratio: number;
}

/** Fewer suited photos than this and the slideshow uses every photo instead. */
const MIN_POOL = 3;

/**
 * Photos whose orientation suits the screen (horizontal on wide screens,
 * vertical on tall ones), so `object-fit: cover` barely crops them.
 */
export function heroPool(photos: HeroPhoto[], wide: boolean): string[] {
  const suited = photos.filter((p) => (wide ? p.ratio > 1.2 : p.ratio < 0.9));
  return (suited.length >= MIN_POOL ? suited : photos).map((p) => p.src);
}

/** A shuffled copy (Fisher–Yates). */
export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
