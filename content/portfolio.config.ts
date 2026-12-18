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
      "Her artistic practice is rooted in documentary photography, with occasional explorations into experimental post-production processes and approaches to image-making. Given her psychological background, certain concepts may, mostly subconsciously, find their way interwoven throughout her imagery. Much of her work investigates themes close to her such as place, remembrance, and family. At the same time, she is also drawn to moments in which she is a stranger acting as witness. Her approach to photography is largely instinctive, guided by curiosity and a desire to document what she finds interesting, whether deeply personal or entirely unfamiliar.",
    ],
    image: photoAt("bio", 1),
  },

  /** Year in the copyright line at the bottom of every page except the homepage. */
  copyrightYear: 2026,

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
      tiles: "square",
      entries: [
        // Synced from Lightroom (content/lightroom-albums.json): `npm run sync`
        {
          id: "people",
          title: "People",
          coverImage: photoAt("analog/people", 1),
          photos: album("analog/people"),
          // Keren (Dec 17): first and last photo big, everything between in pairs
          layout: { solo: [1, 20] },
        },
        {
          id: "places",
          title: "Places",
          coverImage: photoAt("analog/places", 1),
          photos: album("analog/places"),
          // Keren (Dec 17): 1, 6 and 11 big, the rest in pairs
          layout: { solo: [1, 6, 11] },
        },
        {
          id: "things",
          title: "Things",
          coverImage: photoAt("analog/things", 1),
          photos: album("analog/things"),
          // Keren (Dec 17): 5 big, the rest in pairs
          layout: { solo: [5] },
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
      // Keren: Live Music and Projects as wide rectangles stacked, not squares
      tiles: "wide",
      entries: [
        {
          id: "live-music",
          title: "Live Music",
          coverImage: photoAt("digital/live-music", 1),
          photos: album("digital/live-music"),
        },
        {
          // A collection: its own page (/digital/projects) listing the projects
          id: "projects",
          title: "Projects",
          coverImage: photoAt("digital/projects/perception", 1), // Keren: the Perception photo
          shoots: [
            {
              id: "perception",
              title: "Perception",
              coverImage: photoAt("digital/projects/perception", 1),
              photos: album("digital/projects/perception"),
            },
            {
              id: "ksdrkl",
              title: "KSDRKL",
              coverImage: photoAt("digital/projects/ksdrkl", 1),
              photos: album("digital/projects/ksdrkl"),
              // Keren: 1, 2, 5, 6, 7 on their own rows; 3 and 4 together
              layout: { rows: [[1], [2], [3, 4], [5], [6], [7]] },
            },
            {
              id: "sometimes-not-often",
              title: "Sometimes Not Often",
              coverImage: photoAt("digital/projects/sometimes-not-often", 1),
              photos: album("digital/projects/sometimes-not-often"),
              link: { href: "https://sometimesnotoften.com/", label: "sometimesnotoften.com" },
            },
          ],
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
  /**
   * Exact rows by photo number, e.g. [[1], [2], [3, 4]]. Must list every photo once,
   * in order; if the album changes so it no longer fits, the automatic layout is used.
   */
  rows?: number[][];
  /**
   * Photo numbers that get their own full-width row, e.g. [1, 4, 9]; every other
   * photo is shown in pairs, in album order. Photo numbers past the end are ignored.
   */
  solo?: number[];
};

/** A gallery page: /shoot/<id>. */
export type Shoot = {
  id: string;
  title: string;
  coverImage: string;
  photos: Photo[];
  layout?: PhotoLayout;
  /** Optional link shown centered under the photos. */
  link?: { href: string; label: string };
};

/** A tile that opens a page of further tiles: /<group>/<id> (e.g. /digital/projects). */
export type Collection = {
  id: string;
  title: string;
  coverImage: string;
  shoots: Shoot[];
};

export type Entry = Shoot | Collection;

export type Group = {
  id: string;
  title: string;
  /** Tile shape on the group page: squares two per row, or wide rectangles stacked. */
  tiles: "square" | "wide";
  entries: Entry[];
};

export type SiteConfig = typeof siteConfig;

/** The groups, typed for the helpers below. */
const GROUPS: Group[] = siteConfig.groups;

export function isCollection(entry: Entry): entry is Collection {
  return "shoots" in entry;
}

/** A group by id ("analog", "digital"). */
export function getGroup(groupId: string): Group {
  const group = GROUPS.find((g) => g.id === groupId);
  if (!group) throw new Error(`No group "${groupId}" in portfolio.config.ts`);
  return group;
}

/** Page address for a group-page tile. */
export function entryHref(group: Group, entry: Entry): string {
  return isCollection(entry) ? `/${group.id}/${entry.id}` : `/shoot/${entry.id}`;
}

/** Every shoot in a group, including those inside collections. */
export function groupShoots(group: Group): Shoot[] {
  return group.entries.flatMap((e) => (isCollection(e) ? e.shoots : [e]));
}

/** Every shoot on the site. */
export function getAllShoots(): Shoot[] {
  return GROUPS.flatMap(groupShoots);
}

/**
 * The gallery after this one, in menu order (Analog, then Digital), for the
 * "Next" link at the bottom of each shoot page. The last one wraps to the first.
 */
export function getNextShoot(shootId: string): Shoot | undefined {
  const all = getAllShoots();
  const i = all.findIndex((s) => s.id === shootId);
  return i === -1 || all.length < 2 ? undefined : all[(i + 1) % all.length];
}

/** Every collection, with its group. */
export function getAllCollections(): { group: Group; collection: Collection }[] {
  return GROUPS.flatMap((group) =>
    group.entries.filter(isCollection).map((collection) => ({ group, collection }))
  );
}

/** A shoot plus where it lives: its group, and its collection if it's inside one. */
export function findShoot(shootId: string): { shoot: Shoot; group: Group; collection?: Collection } | undefined {
  for (const group of GROUPS) {
    for (const entry of group.entries) {
      if (isCollection(entry)) {
        const shoot = entry.shoots.find((s) => s.id === shootId);
        if (shoot) return { shoot, group, collection: entry };
      } else if (entry.id === shootId) {
        return { shoot: entry, group };
      }
    }
  }
  return undefined;
}

/** A collection by its URL parts, e.g. ("digital", "projects"). */
export function findCollection(groupId: string, collectionId: string) {
  return getAllCollections().find((c) => c.group.id === groupId && c.collection.id === collectionId);
}

/** Homepage slideshow pool: every photo in the Analog group (shuffled per visit by Hero). */
export function getHeroPhotos(): Photo[] {
  const analog = GROUPS.find((g) => g.id === "analog");
  return analog ? groupShoots(analog).flatMap((s) => s.photos) : [];
}

/** Blurred loading preview for any photo path (e.g. a cover image), or undefined. */
export function getPhotoBlur(src: string): string | undefined {
  return _meta.find((m) => m.src === src)?.blur;
}

/** Shoot id → group id, e.g. { people: "analog" }. Lets the Nav mark the current section. */
export function getShootGroups(): Record<string, string> {
  return Object.fromEntries(GROUPS.flatMap((g) => groupShoots(g).map((s) => [s.id, g.id])));
}
