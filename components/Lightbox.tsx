"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT, Z } from "@/lib/constants";
import { type Photo } from "@/content/portfolio.config";
import FadeImage from "./FadeImage";
import Zoomable from "./Zoomable";

interface LightboxProps {
  photos: Photo[];
  initialIndex: number;
  onClose: () => void;
}

const THUMB_SIZE = 60;
const SWIPE_THRESHOLD = 50;

/**
 * Lightbox — full-screen viewer with a thumbnail strip (Vivian Maier style).
 *
 * Arrows / keyboard / swipe to navigate; pinch, double-tap or double-click to
 * zoom (see Zoomable). Photos crossfade with a slight drift
 * in the direction of travel. The previous and next photos are loaded ahead
 * of time so navigation never shows an empty frame.
 */
export default function Lightbox({ photos, initialIndex, onClose }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  /** While zoomed in, swipes pan the photo instead of changing it. */
  const [zoomed, setZoomed] = useState(false);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);

  const count = photos.length;
  const photo = photos[index];

  const go = useCallback(
    (to: number, dir: number) => {
      setDirection(dir);
      setIndex((to + count) % count);
    },
    [count]
  );
  const goNext = useCallback(() => go(index + 1, 1), [go, index]);
  const goPrev = useCallback(() => go(index - 1, -1), [go, index]);

  // Lock page scroll, move focus into the dialog, and restore both on close
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, goNext, goPrev]);

  // Keep the active thumbnail centered in the strip
  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index]);

  const neighbors = count > 1 ? [photos[(index + 1) % count], photos[(index - 1 + count) % count]] : [];

  // Only ever rendered after a click, so `document` always exists here.
  return createPortal(
    <motion.div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: Z.lightbox,
        backgroundColor: "rgba(17, 17, 17, 0.97)",
        backdropFilter: "blur(4px)",
        display: "flex",
        flexDirection: "column",
        outline: "none",
      }}
      onClick={onClose}
    >
      <div className="label" style={{ position: "absolute", top: "1.6rem", right: "4rem", pointerEvents: "none", zIndex: 1 }}>
        {index + 1} / {count}
      </div>

      <button
        className="icon-btn"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        style={{ position: "absolute", top: "1.25rem", right: "1.5rem", fontSize: "1.5rem", padding: "0.25rem", zIndex: 1 }}
        aria-label="Close"
      >
        ×
      </button>

      {count > 1 && (
        <>
          <ArrowButton side="left" onClick={goPrev} />
          <ArrowButton side="right" onClick={goNext} />
        </>
      )}

      {/* Main photo */}
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          // A second finger means a pinch, not a swipe
          setTouchStart(zoomed || e.touches.length > 1 ? null : e.touches[0].clientX);
        }}
        onTouchEnd={(e) => {
          if (touchStart === null || zoomed) return;
          const diff = touchStart - e.changedTouches[0].clientX;
          if (Math.abs(diff) > SWIPE_THRESHOLD) {
            if (diff > 0) goNext();
            else goPrev();
          }
          setTouchStart(null);
        }}
        style={{
          flex: 1,
          minHeight: 0,
          position: "relative",
          display: "grid",
          placeItems: "center",
          padding: "5rem 4rem 1rem",
          overflow: "hidden", // a zoomed photo stays inside the photo area
        }}
      >
        {/* Outgoing and incoming photos share one grid cell, so they crossfade in place */}
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
              center: { opacity: 1, x: 0 },
              exit: (dir: number) => ({ opacity: 0, x: dir * -24 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: EASE_OUT }}
            style={{ gridArea: "1 / 1" }}
          >
            <Zoomable onZoomChange={setZoomed}>
              <FadeImage
                src={photo.src}
                alt={photo.caption || `Photo ${index + 1}`}
                width={photo.width}
                height={photo.height}
                sizes="88vw"
                quality={85}
                preload
                style={{
                  maxHeight: "calc(100vh - 220px)",
                  maxWidth: "88vw",
                  width: "auto",
                  height: "auto",
                  objectFit: "contain",
                }}
                draggable={false}
              />
            </Zoomable>
          </motion.div>
        </AnimatePresence>

        {photo.caption && (
          <p
            style={{
              position: "absolute",
              bottom: "1.25rem",
              left: "4rem",
              maxWidth: "480px",
              fontFamily: "var(--font-mono)",
              fontSize: "14px",
              letterSpacing: "0.03em",
              lineHeight: 1.5,
              color: "var(--silver)",
              pointerEvents: "none",
            }}
          >
            {photo.caption}
          </p>
        )}

        {/* Warm the cache for the photos either side */}
        <div aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
          {neighbors.map((n) => (
            <Image key={n.src} src={n.src} alt="" width={n.width} height={n.height} sizes="88vw" quality={85} />
          ))}
        </div>
      </div>

      {/* Thumbnail strip */}
      {count > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ flexShrink: 0, padding: "1rem 2rem 1.5rem", borderTop: "1px solid var(--mid)" }}
        >
          <div
            className="thumbnail-strip-scroll"
            style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", scrollSnapType: "x mandatory" }}
          >
            {photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                className="thumb"
                aria-current={i === index}
                aria-label={`Go to photo ${i + 1}`}
                ref={(el) => {
                  thumbRefs.current[i] = el;
                }}
                onClick={() => go(i, i > index ? 1 : -1)}
                style={{ width: THUMB_SIZE, height: THUMB_SIZE }}
              >
                <Image
                  src={p.src}
                  alt=""
                  width={THUMB_SIZE}
                  height={THUMB_SIZE}
                  sizes={`${THUMB_SIZE}px`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>,
    document.body
  );
}

function ArrowButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      className="icon-btn"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        position: "absolute",
        [side]: "1.25rem",
        top: "50%",
        transform: "translateY(-50%)",
        padding: "1rem 0.75rem",
        zIndex: 1,
      }}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
    >
      <svg
        width="14"
        height="24"
        viewBox="0 0 14 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points={side === "left" ? "11,2 3,12 11,22" : "3,2 11,12 3,22"} />
      </svg>
    </button>
  );
}
