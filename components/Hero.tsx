"use client";

import { useEffect, useState } from "react";
import Image, { getImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION } from "@/lib/constants";
import { heroPool, shuffle, type HeroPhoto } from "@/lib/hero";

/** How long each slide is fully visible, in seconds. */
const HOLD = 5;
const SIZES = "100vw";
const COVER = { objectFit: "cover" } as const;

/** The server's opening pick for this visit: one for landscape screens, one for portrait. */
export interface HeroOpening {
  wide: string;
  tall: string;
}

/**
 * The first slide, sent in the page's HTML so the browser starts downloading it
 * right away, at top priority. A <picture> lets the browser choose the wide or
 * tall photo itself, before any JavaScript has run.
 */
function Opening({ wide, tall }: HeroOpening) {
  const common = { alt: "", fill: true, sizes: SIZES, style: COVER };
  const {
    props: { srcSet: tallSrcSet },
  } = getImageProps({ ...common, src: tall });
  const { props } = getImageProps({ ...common, src: wide, fetchPriority: "high", loading: "eager" });
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={tallSrcSet} sizes={SIZES} />
      <img {...props} alt="" />
    </picture>
  );
}

/** Fetch a slide ahead of time (same URLs next/image will ask for), so the crossfade never shows a blank frame. */
function preload(src: string) {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: SIZES });
  const img = new window.Image();
  img.sizes = SIZES;
  img.srcset = props.srcSet ?? "";
  img.src = props.src;
}

/**
 * Hero: full-viewport crossfading slideshow (photos stay still; no zoom).
 * Opens on the server's random pick for this visit; the browser then shuffles
 * the remaining photos that suit the screen's orientation.
 * The name and links live in the Nav, so nothing is overlaid here.
 */
export default function Hero({ photos, opening }: { photos: HeroPhoto[]; opening: HeroOpening }) {
  // index 0 is the opening slide; `src` is the photo for any later slide
  const [slide, setSlide] = useState<{ index: number; src: string | null }>({ index: 0, src: null });

  useEffect(() => {
    // Orientation is only known in the browser, so the rest of the order is picked here
    const wide = window.innerWidth > window.innerHeight;
    const first = wide ? opening.wide : opening.tall;
    const order = [first, ...shuffle(heroPool(photos, wide).filter((src) => src !== first))];
    if (order.length < 2) return;

    let i = 0;
    preload(order[1]);
    const timer = setInterval(() => {
      i = (i + 1) % order.length;
      setSlide({ index: i, src: i === 0 ? null : order[i] });
      preload(order[(i + 1) % order.length]);
    }, HOLD * 1000);
    return () => clearInterval(timer);
  }, [photos, opening]);

  return (
    <section
      style={{
        position: "relative",
        width: "100%",
        height: "100svh",
        minHeight: "500px",
        overflow: "hidden",
        backgroundColor: "var(--black)",
      }}
    >
      {/* initial={false}: the opening photo is visible as soon as it loads; later slides crossfade */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.slow, ease: "easeInOut" }}
          style={{ position: "absolute", inset: 0, overflow: "hidden" }}
        >
          {slide.src ? (
            <Image src={slide.src} alt="" fill sizes={SIZES} style={COVER} />
          ) : (
            <Opening {...opening} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
