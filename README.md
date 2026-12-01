# Keren Lifschitz — Photography Portfolio

Static Next.js 16 site (App Router, React 19, TypeScript, Tailwind, Framer Motion). No backend; deploys to Vercel.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also catches missing photos)
npm run lint       # ESLint
npm run sync       # pull every Lightroom album into the site (see below)
```

Deploys go to Keren's Vercel account from the command line (`npx vercel deploy --prod`);
pushing to GitHub does not deploy.

## Structure

```
/                    Full-screen slideshow: random Analog photos, new order each visit
/analog              2×2 tiles: People · Places · Things · Architecture
/digital             Wide tiles: Live Music, Projects
/digital/projects    Wide tiles: Perception, KSDRKL, Sometimes, Not Often
/shoot/[shootId]     Photo grid + full-screen lightbox for one category
/bio                 Portrait, bio text, email + Instagram
```

- `content/portfolio.config.ts`: all content. Groups (Analog, Digital) hold entries: a shoot
  (a gallery at `/shoot/<id>`) or a collection of shoots (its own tile page, e.g. `/digital/projects`).
  Groups choose `tiles: "square" | "wide"`; shoots can set `layout` and an optional `link` shown
  under the photos.
- `content/photo-meta.json`: generated width/height for every photo. Don't edit by hand.
- `components/`: `PhotoGrid` (row-packing grid), `Lightbox`, `Hero`, `Nav`, `TilePage` + `Tile` (group and collection pages), `FadeImage` (images fade in once loaded).
- `styles/globals.css`: design tokens (colors, fonts, motion) and all shared styles: page shell, type, tiles, grid, lightbox, bio.
- `lib/constants.ts`: the same motion values for Framer Motion, plus the z-index stack.

## Updating photos from Lightroom (the usual way)

Each category is a shared Lightroom album, listed in `content/lightroom-albums.json`.

```bash
npm run sync                      # every album
npm run sync digital/live-music   # just one
```

The sync downloads each photo at 2048px in Keren's album order, replaces that folder's photos,
and regenerates `content/photo-meta.json`. Photos whose pixels haven't changed keep their
existing files, so re-running is cheap and only real edits produce new files. Then
`npm run build` and deploy.

**New category:** add `"group/category": "<share link>"` to `content/lightroom-albums.json`, run
`npm run sync group/category`, and add one entry to `portfolio.config.ts`:

```ts
{
  id: "projects",
  title: "Projects",
  coverImage: photoAt("digital/projects", 1), // 1st photo in the folder
  photos: album("digital/projects"),          // every photo, in order
}
```

## Adding photos by hand

Put JPGs in `public/photos/<group>/<category>/` named `01.jpg`, `02.jpg`, … in display order, then
run `npm run gen-meta`. It renames each file to include a fingerprint of its contents
(`03.jpg` → `03-a1b2c3d4.jpg`, so caches never show an old version), records its size and makes a
blurred loading preview. `npm run build` fails with a clear message if a folder is empty.

Photos are served through `next/image`, which sends each screen a right-sized WebP
(see `images` in `next.config.js`).

Full-resolution originals go in `originals/` (gitignored and never uploaded). Only the resized copies in `public/photos/` are deployed.

## Photo grid

Photos are never cropped. Each row is sized so its photos share one height:

- a landscape photo pairs with the next photo (2 per row)
- 2–3 consecutive portrait/square photos share a row
- a lone last photo is full width
- per category, `layout` in the config can give landscapes their own full-width row
  (`soloLandscapes: true`), limit rows to 2 photos (`perRow: 2`), or list exact rows by photo
  number (`rows: [[1], [2], [3, 4]]`, used while it still matches the album). People,
  Architecture and KSDRKL use these (Keren's requests). The logic lives in `lib/photo-layout.ts`.
- on phones (<600px) every photo is full width
- shoots that are all landscape use a simple 2-column grid

## Search and sharing

- `siteConfig.url` and `siteConfig.description` in the config drive canonical links and search snippets.
- `app/sitemap.ts` and `app/robots.ts` generate `/sitemap.xml` and `/robots.txt` from the config.
- Every page has a link-preview image (`opengraph-image.tsx`, drawn by `lib/og.tsx`): a photo
  with the page title in the site's fonts. Categories use their cover photo.
- `lib/seo.ts` builds each page's metadata and the schema.org data describing Keren as a photographer.
- `www.kerenlifschitz.com` permanently redirects to `kerenlifschitz.com` (next.config.ts).

## Analytics

Vercel Web Analytics (`<Analytics />` in app/layout.tsx): cookie-free, so no consent banner.
Views appear in the Vercel project's **Analytics** tab. Opening a photo changes the URL
(`?photo=3`), so individual photo views are counted too.

## Motion

One easing curve (`--ease-out` / `EASE_OUT`) everywhere. Pages fade in on navigation
(`app/template.tsx`), tiles rise in with a stagger, photos fade in as they load, and the
lightbox crossfades between photos. Everything respects the visitor's "reduce motion" setting.
