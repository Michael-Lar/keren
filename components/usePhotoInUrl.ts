"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

const PARAM = "photo";
/** Fired after we change the URL ourselves (pushState/replaceState don't emit popstate). */
const URL_CHANGED = "photo-url-change";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_CHANGED, onChange);
  };
}

/** 1-based photo number from ?photo=N, or null. */
function readPhoto(): number | null {
  const n = Number(new URLSearchParams(window.location.search).get(PARAM));
  return Number.isInteger(n) && n >= 1 ? n : null;
}

function writePhoto(n: number | null, mode: "push" | "replace") {
  const url = new URL(window.location.href);
  if (n === null) url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, String(n));
  // Keep history.state: Next.js stores its router state there
  if (mode === "push") window.history.pushState(window.history.state, "", url);
  else window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(URL_CHANGED));
}

/**
 * The open lightbox photo lives in the URL (?photo=3), so:
 * - the browser's Back button closes the lightbox instead of leaving the page
 * - moving between photos replaces the entry, so one Back always closes it
 * - a link with ?photo=N opens straight to that photo
 */
export function usePhotoInUrl(count: number) {
  const photo = useSyncExternalStore(subscribe, readPhoto, () => null);
  const index = photo !== null && photo <= count ? photo - 1 : null;

  /** True when we added the history entry (vs. arriving on a ?photo= link). */
  const pushed = useRef(false);
  useEffect(() => {
    if (index === null) pushed.current = false; // closed, e.g. by the Back button
  }, [index]);

  const open = useCallback((i: number) => {
    pushed.current = true;
    writePhoto(i + 1, "push");
  }, []);

  const show = useCallback((i: number) => writePhoto(i + 1, "replace"), []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // removes our entry; popstate closes the lightbox
    } else {
      writePhoto(null, "replace"); // arrived via a shared link: just drop ?photo
    }
  }, []);

  return { index, open, show, close };
}
