import { connection } from "next/server";
import Hero from "@/components/Hero";
import { getHeroPhotos } from "@/content/portfolio.config";
import { heroPool, pickRandom } from "@/lib/hero";

/** Landing page: full-screen slideshow only. Name and links live in the Nav. */
export default async function HomePage() {
  // Rendered per visit (not once at build), so every visit opens on a different photo
  await connection();

  // Only what the slideshow needs, so the browser doesn't receive the whole photo config
  const photos = getHeroPhotos().map(({ src, ratio }) => ({ src, ratio }));
  if (photos.length === 0) return <main />;

  const opening = { wide: pickRandom(heroPool(photos, true)), tall: pickRandom(heroPool(photos, false)) };
  return (
    <main>
      <Hero photos={photos} opening={opening} />
    </main>
  );
}
