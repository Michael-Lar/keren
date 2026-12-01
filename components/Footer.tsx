"use client";

import { usePathname } from "next/navigation";

/** Copyright line at the bottom of every page except the homepage slideshow. */
export default function Footer({ text }: { text: string }) {
  if (usePathname() === "/") return null;
  return (
    <footer className="site-footer">
      <p className="label">{text}</p>
    </footer>
  );
}
