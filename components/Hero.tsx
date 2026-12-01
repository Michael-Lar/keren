"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION, EASE_OUT } from "@/lib/constants";

/** How long each slide is fully visible, in seconds. */
const HOLD = 5;

export interface HeroPhoto {
  src: string;
  /** width / height */
  ratio: number;
}

/**
 * Pick slides for this visit: Analog photos whose orientation suits the screen
 * (horizontal on wide screens, vertical on tall ones, so `cover` barely crops),
 * in a fresh random order.
 */
function pickSlides(all: HeroPhoto[]): string[] {
  const wide = window.innerWidth >= window.innerHeight;
  const suited = all.filter((p) => (wide ? p.ratio > 1.2 : p.ratio < 0.9));
  const pool = (suited.length >= 3 ? suited : all).map((p) => p.src);

  // Fisher–Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

function Slideshow({ photos }: { photos: HeroPhoto[] }) {
  // Runs only in the browser (see `dynamic` below), so randomness is safe here.
  const [slides] = useState(() => pickSlides(photos));
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % slides.length), HOLD * 1000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const next = (current + 1) % slides.length;

  return (
    <>
      <AnimatePresence>
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DURATION.slow, ease: "easeInOut" }}
          style={{ position: "absolute", inset: 0, overflow: "hidden" }}
        >
          {/* Drift runs through the whole hold + both crossfades, so motion never stops mid-fade */}
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: 1.06 }}
            transition={{ duration: HOLD + DURATION.slow * 2, ease: EASE_OUT }}
            style={{ position: "absolute", inset: 0 }}
          >
            <Image
              src={slides[current]}
              alt=""
              fill
              sizes="100vw"
              preload={current === 0}
              style={{ objectFit: "cover" }}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Load the next slide ahead of time so the crossfade never shows a blank frame */}
      {slides.length > 1 && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0, pointerEvents: "none" }}>
          <Image src={slides[next]} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        </div>
      )}
    </>
  );
}

// Client-only: the pre-built page can't know which photos this visitor will get.
const ClientSlideshow = dynamic(() => Promise.resolve(Slideshow), { ssr: false });

/**
 * Hero — full-viewport crossfading slideshow with a slow Ken Burns drift.
 * The name and links live in the Nav, so nothing is overlaid here.
 */
export default function Hero({ photos }: { photos: HeroPhoto[] }) {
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
      <ClientSlideshow photos={photos} />
    </section>
  );
}
