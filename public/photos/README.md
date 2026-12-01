# public/photos

Resized, web-ready photos (about 2048px on the long edge). Everything here is deployed.

```
bio/portrait-….jpg    Bio page portrait
analog/people/        01-….jpg … in display order (suffix = content fingerprint)
analog/places/
analog/things/
analog/architecture/
live-music/whitewater-11-29-24/
```

The homepage slideshow shuffles all Analog photos on each visit, picking ones that suit the screen (see `components/Hero.tsx`).

After adding, removing or replacing files, run `npm run gen-meta`, then `npm run build`.
See the root README for the full steps.
