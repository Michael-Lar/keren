/**
 * ============================================================
 * PORTFOLIO CONFIG — THE ONLY FILE YOU NEED TO EDIT
 * ============================================================
 *
 * This is your entire portfolio in one file. Change your name,
 * swap images, add shoots, reorder groups — all here.
 *
 * Aspect ratios are auto-detected from image files.
 * Run `npm run gen-meta` after adding new photos.
 * ============================================================
 */

import photoMetaRaw from "./photo-meta.json";

// ============================================================
// Internal: aspect-ratio lookup from generated metadata
// ============================================================

export type PhotoAspect = "3:4" | "4:3" | "1:1";

type _Meta = { src: string; width: number; height: number; aspect: PhotoAspect; blur: string };

const _meta = photoMetaRaw as _Meta[];

/**
 * Every photo in public/photos/<dir>/, in file-name order (01-…, 02-…).
 * File names carry a content hash (added by `npm run gen-meta`), so this
 * never needs a count or exact names.
 */
function album(dir: string): Photo[] {
  const prefix = `/photos/${dir}/`;
  const found = _meta.filter((m) => m.src.startsWith(prefix) && !m.src.slice(prefix.length).includes("/"));
  if (found.length === 0) {
    // Fail the build loudly instead of shipping an empty gallery.
    throw new Error(`No photos in public${prefix}. Add files, then run \`npm run gen-meta\`.`);
  }
  return found.map((m) => ({
    src: m.src,
    caption: "",
    aspect: m.aspect,
    width: m.width,
    height: m.height,
    ratio: m.width / m.height,
    blur: m.blur,
  }));
}

/** The nth photo (1-based) of a folder, e.g. photoAt("analog/places", 6). */
function photoAt(dir: string, n: number): string {
  const photos = album(dir);
  if (n < 1 || n > photos.length) {
    throw new Error(`photoAt("${dir}", ${n}): that folder has ${photos.length} photos.`);
  }
  return photos[n - 1].src;
}

// ============================================================
// Site config
// ============================================================

export const siteConfig = {
  /**
   * Your full name. Displayed in the nav (top-left) on every
   * page and large in the hero. The nav name always links home.
   */
  name: "Keren Lifschitz",

  /** Live address. Used for canonical links, the sitemap and link previews. */
  url: "https://kerenlifschitz.com",

  /** Search-result summary for the homepage (aim for under ~160 characters). */
  description:
    "Photography by Keren Lifschitz, an Israeli-American artist in New York City. Documentary work on film and digital: people, places, architecture, live music.",

  /**
   * Short descriptor shown below your name in the hero,
   * in tiny monospaced font at ~40% opacity.
   */
  tagline: "Film & Digital Photography",

  /**
   * Bio page content.
   */
  bio: {
    paragraphs: [
      "Keren Lifschitz is an Israeli-American artist based in New York City, frequently returning to her other homes in Los Angeles, California, and Israel. She holds a BFA in Photography from Parsons School of Design and a BA in Psychology from The New School; and is currently pursuing a PhD in Psychology.",
      "Her artistic practice is rooted in documentary photography, with occasional explorations into experimental approaches to image-making and post-production processes.",
    ],
    image: photoAt("bio", 1),
  },

  /**
   * Contact info shown on the /bio page.
   * Instagram handle without the @.
   */
  contact: {
    email: "keren.lifschitz3@gmail.com",
    instagram: "k.sdrkl",
  },

  /**
   * Image shown when the site is shared (link previews). The homepage
   * slideshow itself draws randomly from every Analog photo; see getHeroPhotos().
   */
  shareImage: photoAt("analog/places", 6),

  /**
   * ============================================================
   * GROUPS — Analog / Digital. Each group contains shoots (galleries).
   * ============================================================
   */
  groups: [
    {
      id: "analog",
      title: "Analog",
      shoots: [
        // Synced from Lightroom (content/lightroom-albums.json): `npm run sync`
        {
          id: "people",
          title: "People",
          coverImage: photoAt("analog/people", 1),
          photos: album("analog/people"),
          // Keren: landscapes on their own rows, squares two by two
          layout: { soloLandscapes: true, perRow: 2 },
        },
        {
          id: "places",
          title: "Places",
          coverImage: photoAt("analog/places", 1),
          photos: album("analog/places"),
        },
        {
          id: "things",
          title: "Things",
          coverImage: photoAt("analog/things", 1),
          photos: album("analog/things"),
        },
        {
          id: "architecture",
          title: "Architecture",
          coverImage: photoAt("analog/architecture", 1),
          photos: album("analog/architecture"),
          // Keren: landscapes larger, each on its own row
          layout: { soloLandscapes: true },
        },
      ],
    },
    {
      id: "digital",
      title: "Digital",
      shoots: [
        // TODO: add Projects when its album arrives
        {
          id: "live-music",
          title: "Live Music",
          coverImage: photoAt("digital/live-music", 1),
          photos: album("digital/live-music"),
        },
      ],
    },
  ] satisfies Group[],
};

// ============================================================
// TypeScript types — exported for use in components
// ============================================================

export type Photo = {
  src: string;
  caption: string;
  aspect: PhotoAspect;
  /** Pixel dimensions of the file, from photo-meta.json. */
  width: number;
  height: number;
  /** width / height */
  ratio: number;
  /** Blurred preview (data URL) shown while the photo loads. */
  blur: string;
};

/** Optional per-shoot grid tweaks (see lib/photo-layout.ts). */
export type PhotoLayout = {
  /** Give every landscape photo its own full-width row. */
  soloLandscapes?: boolean;
  /** Most portrait/square photos side by side in a row (default 3). */
  perRow?: 2 | 3;
};

export type Shoot = {
  id: string;
  title: string;
  coverImage: string;
  photos: Photo[];
  layout?: PhotoLayout;
};

export type Group = {
  id: string;
  title: string;
  shoots: Shoot[];
};

export type SiteConfig = typeof siteConfig;

/** Get all shoots across groups. */
export function getAllShoots(): Shoot[] {
  return siteConfig.groups.flatMap((g) => g.shoots);
}

/** Find a shoot by id. */
export function getShootById(shootId: string): Shoot | undefined {
  return getAllShoots().find((s) => s.id === shootId);
}

/** Find the group that contains a shoot. */
export function getGroupForShoot(shootId: string): Group | undefined {
  return siteConfig.groups.find((g) => g.shoots.some((s) => s.id === shootId));
}

/** Homepage slideshow pool: every photo in the Analog group (shuffled per visit by Hero). */
export function getHeroPhotos(): Photo[] {
  return siteConfig.groups.find((g) => g.id === "analog")?.shoots.flatMap((s) => s.photos) ?? [];
}

/** Blurred loading preview for any photo path (e.g. a cover image), or undefined. */
export function getPhotoBlur(src: string): string | undefined {
  return _meta.find((m) => m.src === src)?.blur;
}

/** Shoot id → group id, e.g. { people: "analog" }. Lets the Nav mark the current section. */
export function getShootGroups(): Record<string, string> {
  return Object.fromEntries(siteConfig.groups.flatMap((g) => g.shoots.map((s) => [s.id, g.id])));
}
