# public/photos

Resized, web-ready photos (about 2048px on the long edge). Everything here is deployed.

```
bio/portrait-….jpg    Bio page portrait
analog/people/        01-….jpg … in display order (suffix = content fingerprint)
analog/places/
analog/things/
analog/architecture/
digital/live-music/
```

The homepage slideshow shuffles all Analog photos on each visit, picking ones that suit the screen (see `components/Hero.tsx`).

Album folders are filled by `npm run sync` (see content/lightroom-albums.json).
After changing files by hand, run `npm run gen-meta`, then `npm run build`.
See the root README for the full steps.
