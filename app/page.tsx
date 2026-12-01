import Hero from "@/components/Hero";
import { getHeroPhotos } from "@/content/portfolio.config";

/** Landing page: full-screen slideshow only. Name and links live in the Nav. */
export default function HomePage() {
  // Only what the slideshow needs, so the browser doesn't receive the whole photo config
  const photos = getHeroPhotos().map(({ src, ratio }) => ({ src, ratio }));
  return (
    <main>
      <Hero photos={photos} />
    </main>
  );
}
