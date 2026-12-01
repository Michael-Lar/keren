/**
 * npm run sync                       — mirror every album in content/lightroom-albums.json
 * npm run sync digital/live-music    — just one (or several) folders
 *
 * For each album: reads Keren's Lightroom share link, downloads the 2048px
 * version of every photo in her album order, and replaces the folder's photos
 * (public/photos/<folder>/01.jpg, 02.jpg, …). Then fingerprints the files and
 * regenerates content/photo-meta.json. A folder is only replaced once all of
 * its downloads have succeeded.
 *
 * Lightroom re-encodes files on every download (same pixels, different bytes),
 * so a photo whose pixels match one already in the folder keeps the existing
 * file. Unchanged photos keep their fingerprinted names and cached URLs.
 *
 * To add a category: add "group/category": "<share link>" to
 * content/lightroom-albums.json, run the sync, and add one entry to
 * content/portfolio.config.ts using album("group/category").
 */
import { createHash } from "crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import sharp from "sharp";
import { IMAGE_EXT, PHOTOS_DIR, updatePhotoMeta } from "./lib/photo-meta";

const ALBUMS_FILE = join(process.cwd(), "content", "lightroom-albums.json");
const HEADERS = { "User-Agent": "Mozilla/5.0 (portfolio-sync)" };
const PARALLEL_DOWNLOADS = 4;

interface Asset {
  payload?: { order?: string };
  asset: {
    links: Record<string, { href: string }>;
    payload: { captureDate?: string; importSource?: { fileName?: string } };
  };
}

async function fetchOk(url: string): Promise<Response> {
  const res = await fetch(url, { headers: HEADERS, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res;
}

/** Lightroom's API prefixes JSON with `while (1) {}` on its own line. */
async function fetchApi<T>(url: string): Promise<T> {
  const text = await (await fetchOk(url)).text();
  return JSON.parse(text.slice(text.indexOf("\n") + 1)) as T;
}

/** Same ordering Lightroom's web gallery shows for the album's sort setting. */
function sortAssets(assets: Asset[], sortOrder: string | undefined): Asset[] {
  const byKey = (key: (a: Asset) => string) => (a: Asset, b: Asset) => {
    const x = key(a);
    const y = key(b);
    return x < y ? -1 : x > y ? 1 : 0; // plain comparison: capitals sort before lowercase
  };
  const custom = byKey((a) => a.payload?.order ?? "");
  const captured = byKey((a) => a.asset.payload.captureDate ?? "");

  switch (sortOrder) {
    case "customAsc":
      return [...assets].sort(custom);
    case "customDesc":
      return [...assets].sort(custom).reverse();
    case "captureDateAsc":
      return [...assets].sort(captured);
    case "captureDateDesc":
      return [...assets].sort(captured).reverse();
    default:
      console.warn(`  ! Unknown album sort "${sortOrder}", keeping Lightroom's API order`);
      return assets;
  }
}

async function fetchAlbum(shareUrl: string) {
  const page = await fetchOk(shareUrl); // follows adobe.ly short links too
  const html = await page.text();
  const space = page.url.match(/shares\/([0-9a-f]{32})/)?.[1];
  const album = html.match(/albums\/([0-9a-f]{32})/)?.[1];
  const sortOrder = html.match(/"assetSortOrder":"([^"]+)"/)?.[1];
  if (!space || !album) {
    throw new Error(`Couldn't find an album at ${shareUrl}. Is the link still shared publicly?`);
  }

  const base = `https://lightroom.adobe.com/v2/spaces/${space}/`;
  const assets: Asset[] = [];
  let next: string | undefined = `albums/${album}/assets?embed=asset&subtype=image&limit=500`;
  while (next) {
    const data: { resources: Asset[]; links?: { next?: { href: string } } } = await fetchApi(base + next);
    assets.push(...data.resources);
    next = data.links?.next?.href;
  }
  return { base, sortOrder, assets: sortAssets(assets, sortOrder) };
}

/** Hash of decoded pixels, so re-encoded copies of the same image compare equal. */
async function pixelHash(input: string | Buffer): Promise<string> {
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  return createHash("sha256").update(`${info.width}x${info.height}x${info.channels}`).update(data).digest("hex");
}

async function syncFolder(folder: string, shareUrl: string) {
  const { base, sortOrder, assets } = await fetchAlbum(shareUrl);
  if (assets.length === 0) throw new Error(`${folder}: the Lightroom album is empty.`);

  const target = join(PHOTOS_DIR, folder);
  mkdirSync(target, { recursive: true });
  const old = readdirSync(target).filter((f) => IMAGE_EXT.test(f));
  const existing = new Map<string, string>(); // pixel hash → current file
  for (const f of old) existing.set(await pixelHash(join(target, f)), join(target, f));
  let kept = 0;

  // Download everything into a temp folder first
  const staging = mkdtempSync(join(tmpdir(), "lightroom-sync-"));
  try {
    for (let i = 0; i < assets.length; i += PARALLEL_DOWNLOADS) {
      await Promise.all(
        assets.slice(i, i + PARALLEL_DOWNLOADS).map(async (a, j) => {
          const n = i + j + 1;
          const href = a.asset.links["/rels/rendition_type/2048"]?.href;
          const name = a.asset.payload.importSource?.fileName ?? `photo ${n}`;
          if (!href) throw new Error(`${folder}: "${name}" has no 2048px version in Lightroom yet.`);
          const bytes = Buffer.from(await (await fetchOk(base + href)).arrayBuffer());
          const same = existing.get(await pixelHash(bytes));
          if (same) kept++;
          writeFileSync(join(staging, `${String(n).padStart(2, "0")}.jpg`), same ? readFileSync(same) : bytes);
        })
      );
    }

    // All downloads succeeded: swap the folder's photos
    old.forEach((f) => rmSync(join(target, f)));
    readdirSync(staging).forEach((f) => renameSync(join(staging, f), join(target, f)));
    const changed = assets.length - kept;
    console.log(
      `✓ ${folder}: ${assets.length} photos (was ${old.length}), ` +
        `${changed === 0 ? "no new or edited photos" : `${changed} new or edited`}, order: ${sortOrder}`
    );
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

async function main() {
  const { $comment: _, ...albums } = JSON.parse(readFileSync(ALBUMS_FILE, "utf8")) as Record<string, string>;
  const requested = process.argv.slice(2);
  const unknown = requested.filter((f) => !(f in albums));
  if (unknown.length) {
    throw new Error(`Not in content/lightroom-albums.json: ${unknown.join(", ")}\nKnown: ${Object.keys(albums).join(", ")}`);
  }

  for (const folder of requested.length ? requested : Object.keys(albums)) {
    await syncFolder(folder, albums[folder]);
  }
  await updatePhotoMeta();
}

main().catch((err) => {
  console.error(`\n✗ ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
