# Keren Lifschitz — Photography Portfolio

Static Next.js 16 site (App Router, React 19, TypeScript, Tailwind, Framer Motion). No backend; deploys to Vercel.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also catches missing photos)
npm run lint       # ESLint
```

## Structure

```
/                    Full-screen slideshow: random Analog photos, new order each visit
/analog              2×2 tiles: People · Places · Things · Architecture
/digital             Square tiles: Live Music · Projects
/shoot/[shootId]     Photo grid + full-screen lightbox for one category
/bio                 Portrait, bio text, email + Instagram
```

- `content/portfolio.config.ts`: all content (name, bio, contact, hero images, groups → shoots → photos). Most edits happen here.
- `content/photo-meta.json`: generated width/height for every photo. Don't edit by hand.
- `components/`: `PhotoGrid` (row-packing grid), `Lightbox`, `Hero`, `Nav`, `GroupPage` + `SquareTile` (Analog/Digital pages), `FadeImage` (images fade in once loaded).
- `styles/globals.css`: design tokens (colors, fonts, motion) and all shared styles: page shell, type, tiles, grid, lightbox, bio.
- `lib/constants.ts`: the same motion values for Framer Motion, plus the z-index stack.

## Adding or changing photos

1. Put JPGs in `public/photos/<group>/<category>/` named `01.jpg`, `02.jpg`, … in display order
   (delete the old files first when replacing a whole set).
   About 2000–2500px on the long edge, under 1 MB each.
2. Run `npm run gen-meta`. It renames each file to include a fingerprint of its contents
   (`03.jpg` → `03-a1b2c3d4.jpg`) and records its dimensions. A reordered or re-edited photo
   gets a new name, so caches never show the old picture.
3. A new category needs one entry in `portfolio.config.ts`. No counts or file names:
   ```ts
   {
     id: "people",
     title: "People",
     coverImage: photoAt("analog/people", 1), // 1st photo in the folder
     photos: album("analog/people"),          // every photo, in file-name order
   }
   ```
4. Run `npm run build`. It fails with a clear message if a folder is empty or missing.

Photos are served through `next/image`, which sends each screen a right-sized WebP
(see `images` in `next.config.js`).

Full-resolution originals go in `originals/` (gitignored and never uploaded). Only the resized copies in `public/photos/` are deployed.

## Photo grid

Photos are never cropped. Each row is sized so its photos share one height:

- a landscape photo pairs with the next photo (2 per row)
- 2–3 consecutive portrait/square photos share a row
- a lone last photo is full width
- on phones (<600px) every photo is full width
- shoots that are all landscape use a simple 2-column grid

## Motion

One easing curve (`--ease-out` / `EASE_OUT`) everywhere. Pages fade in on navigation
(`app/template.tsx`), tiles rise in with a stagger, photos fade in as they load, and the
lightbox crossfades between photos. Everything respects the visitor's "reduce motion" setting.
