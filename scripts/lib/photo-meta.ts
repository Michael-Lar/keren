/**
 * Photo metadata, shared by `npm run gen-meta` and `npm run sync`.
 *
 * 1. Fingerprints every image in public/photos/ by renaming it to
 *    `<name>-<8-char content hash>.<ext>`, e.g. 03.jpg → 03-a1b2c3d4.jpg.
 *    Unchanged files keep their names. A changed or swapped file gets a new
 *    name, so no cache (Vercel's image optimizer, visitors' browsers) can keep
 *    serving the old picture under the same URL.
 * 2. Writes content/photo-meta.json: each image's size plus a tiny blurred
 *    preview shown while the real photo loads. portfolio.config.ts reads it, so
 *    photo order, count and aspect ratios all come from the files themselves.
 */

import sharp from "sharp";
import { createHash } from "crypto";
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "fs";
import { extname, join, relative } from "path";

const ROOT = process.cwd();
export const PHOTOS_DIR = join(ROOT, "public", "photos");
const OUTPUT_FILE = join(ROOT, "content", "photo-meta.json");
export const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const HASH_SUFFIX = /-[0-9a-f]{8}$/;

type PhotoAspect = "3:4" | "4:3" | "1:1";

interface PhotoMeta {
  src: string;
  width: number;
  height: number;
  aspect: PhotoAspect;
  /** CSS-ready data URL: a ~10px thumbnail, Gaussian-blurred via SVG. */
  blur: string;
}

function classifyAspect(width: number, height: number): PhotoAspect {
  const ratio = width / height;
  if (ratio > 1.1) return "4:3"; // landscape
  if (ratio < 0.91) return "3:4"; // portrait
  return "1:1"; // square
}

function walkDir(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walkDir(full);
    return IMAGE_EXT.test(entry) ? [full] : [];
  });
}

/** Rename `file` to carry a hash of its contents; returns the (possibly new) path. */
function fingerprint(file: string): string {
  const ext = extname(file);
  const base = file.slice(0, -ext.length).replace(HASH_SUFFIX, "");
  const hash = createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8);
  const target = `${base}-${hash}${ext.toLowerCase().replace(".jpeg", ".jpg")}`;
  if (target !== file) renameSync(file, target);
  return target;
}

/** Same technique next/image uses for `placeholder="blur"`: tiny JPEG inside a blurring SVG. */
async function blurPlaceholder(file: string): Promise<string> {
  const { data, info } = await sharp(file)
    .resize(10, 10, { fit: "inside" })
    .jpeg({ quality: 50 })
    .toBuffer({ resolveWithObject: true });
  const w = info.width * 40;
  const h = info.height * 40;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='xMidYMid slice'>` +
    `<filter id='b' color-interpolation-filters='sRGB'><feGaussianBlur stdDeviation='20'/>` +
    `<feComponentTransfer><feFuncA type='discrete' tableValues='1 1'/></feComponentTransfer></filter>` +
    `<image width='100%' height='100%' preserveAspectRatio='xMidYMid slice' filter='url(#b)' ` +
    `href='data:image/jpeg;base64,${data.toString("base64")}'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export async function updatePhotoMeta(): Promise<void> {
  const files = walkDir(PHOTOS_DIR).map(fingerprint);

  const results: PhotoMeta[] = [];
  for (const file of files) {
    const { width, height } = await sharp(file).metadata();
    if (!width || !height) {
      console.warn(`  Skipping (no dimensions): ${file}`);
      continue;
    }
    results.push({
      src: "/" + relative(join(ROOT, "public"), file).replace(/\\/g, "/"),
      width,
      height,
      aspect: classifyAspect(width, height),
      blur: await blurPlaceholder(file),
    });
  }

  // Sorted by path: within a folder this is display order (01-…, 02-…)
  results.sort((a, b) => a.src.localeCompare(b.src));
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2) + "\n");
  console.log(`Photo metadata: ${results.length} images → content/photo-meta.json`);
}
