/**
 * gen-photo-meta.ts — run after adding, removing, reordering or re-editing photos:
 *
 *   npm run gen-meta
 *
 * 1. Fingerprints every image in public/photos/ by renaming it to
 *    `<name>-<8-char content hash>.<ext>`, e.g. 03.jpg → 03-a1b2c3d4.jpg.
 *    Re-running is a no-op for unchanged files. A changed or swapped file gets a
 *    new name, so no cache (Vercel's image optimizer, visitors' browsers) can
 *    keep serving the old picture under the same URL.
 * 2. Records each image's pixel size in content/photo-meta.json, which
 *    portfolio.config.ts reads, so photo order, count and aspect ratios all come
 *    from the files themselves.
 */

import sharp from "sharp";
import { createHash } from "crypto";
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "fs";
import { extname, join, relative } from "path";

const PHOTOS_DIR = join(process.cwd(), "public", "photos");
const OUTPUT_FILE = join(process.cwd(), "content", "photo-meta.json");
const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const HASH_SUFFIX = /-[0-9a-f]{8}$/;

type PhotoAspect = "3:4" | "4:3" | "1:1";

interface PhotoMeta {
  src: string;
  width: number;
  height: number;
  aspect: PhotoAspect;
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

async function main() {
  const files = walkDir(PHOTOS_DIR).map(fingerprint);
  console.log(`Found ${files.length} images in public/photos/`);

  const results: PhotoMeta[] = [];
  for (const file of files) {
    const { width, height } = await sharp(file).metadata();
    if (!width || !height) {
      console.warn(`  Skipping (no dimensions): ${file}`);
      continue;
    }
    results.push({
      src: "/" + relative(join(process.cwd(), "public"), file).replace(/\\/g, "/"),
      width,
      height,
      aspect: classifyAspect(width, height),
    });
  }

  // Sorted by path: within a folder this is display order (01-…, 02-…)
  results.sort((a, b) => a.src.localeCompare(b.src));
  writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2) + "\n");
  console.log(`Wrote ${results.length} entries to content/photo-meta.json`);
}

main();
