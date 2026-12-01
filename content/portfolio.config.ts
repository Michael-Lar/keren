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

type _Meta = { src: string; width: number; height: number; aspect: PhotoAspect };

const _metaMap = new Map<string, _Meta>(
  (photoMetaRaw as _Meta[]).map((m) => [m.src, m])
);

/** Build a photo array from src paths and optional captions. */
function photos(srcs: string[], captions: (string | undefined)[] = []): Photo[] {
  return srcs.map((src, i) => {
    const m = _metaMap.get(src);
    if (!m) {
      // Fail the build loudly instead of shipping a broken image.
      throw new Error(
        `Photo not found: ${src}. Check the file exists in public/, then run \`npm run gen-meta\`.`
      );
    }
    return {
      src,
      caption: captions[i] ?? "",
      aspect: m.aspect,
      width: m.width,
      height: m.height,
      ratio: m.width / m.height,
    };
  });
}

/** Numbered photos in a folder: /photos/<dir>/01.jpg … NN.jpg */
function folder(dir: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) =>
    `/photos/${dir}/${String(i + 1).padStart(2, "0")}.jpg`
  );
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
    image: "/photos/bio/portrait.jpg",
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
   * Hero slideshow images. Order matters — they cycle in sequence.
   */
  heroImages: [
    // TEMPORARY: placeholders from Analog until the homepage album arrives
    "/photos/analog/places/06.jpg",
    "/photos/analog/architecture/01.jpg",
    "/photos/analog/things/02.jpg",
    "/photos/analog/people/01.jpg",
    "/photos/analog/places/03.jpg",
  ],

  heroVideo: null as string | null,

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
        // Photo order matches the Lightroom albums (custom sort).
        {
          id: "people",
          title: "People",
          coverImage: "/photos/analog/people/01.jpg",
          photos: photos(folder("analog/people", 8)),
        },
        {
          id: "places",
          title: "Places",
          coverImage: "/photos/analog/places/01.jpg",
          photos: photos(folder("analog/places", 10)),
        },
        {
          id: "things",
          title: "Things",
          coverImage: "/photos/analog/things/01.jpg",
          photos: photos(folder("analog/things", 8)),
        },
        {
          id: "architecture",
          title: "Architecture",
          coverImage: "/photos/analog/architecture/01.jpg",
          photos: photos(folder("analog/architecture", 16)),
        },
      ],
    },
    {
      id: "digital",
      title: "Digital",
      shoots: [
        // TODO: replace with the Live Music album; add Projects when its album arrives
        {
          id: "live-music",
          title: "Live Music",
          coverImage: "/photos/live-music/whitewater-11-29-24/01.jpg",
          photos: photos(folder("live-music/whitewater-11-29-24", 39)),
        },
      ],
    },
  ],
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
};

export type Shoot = {
  id: string;
  title: string;
  coverImage: string;
  photos: Photo[];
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
