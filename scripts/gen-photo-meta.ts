/**
 * npm run gen-meta — after adding, removing or replacing photos by hand in
 * public/photos/. (Albums synced from Lightroom with `npm run sync` run this
 * automatically.) See scripts/lib/photo-meta.ts for what it does.
 */
import { updatePhotoMeta } from "./lib/photo-meta";

updatePhotoMeta();
