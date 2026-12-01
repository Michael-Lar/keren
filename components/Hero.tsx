"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio.config";
import { DURATION, EASE_OUT } from "@/lib/constants";

/** How long each slide is fully visible, in seconds. */
const HOLD = 5;

/**
 * Hero — full-viewport crossfading slideshow with a slow Ken Burns drift.
 * The name and links live in the Nav, so nothing is overlaid here.
 */
export default function Hero() {
  const images = siteConfig.heroImages;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % images.length), HOLD * 1000);
    return () => clearInterval(timer);
  }, [images.length]);

  const next = (current + 1) % images.length;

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
              src={images[current]}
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
      {images.length > 1 && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0, pointerEvents: "none" }}>
          <Image src={images[next]} alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        </div>
      )}
    </section>
  );
}
