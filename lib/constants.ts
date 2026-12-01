/**
 * Design constants for values used in JS (Framer Motion, z-index).
 * CSS equivalents live in styles/globals.css (:root) — keep them in sync.
 */

/** Z-index layer stack. */
export const Z = {
  navOverlay: 999,
  nav: 1000,
  grain: 9998,
  lightbox: 9999,
} as const;

/** Shared easing — matches --ease-out in globals.css (a soft "ease out quint"). */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Durations in seconds. */
export const DURATION = {
  fast: 0.2,
  base: 0.6,
  /** Hero crossfade */
  slow: 1.6,
} as const;
