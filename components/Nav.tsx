"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT, Z } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/analog", label: "Analog" },
  { href: "/digital", label: "Digital" },
  { href: "/bio", label: "Bio" },
];

/** Which top-level section the current URL belongs to (shoot pages count as their group). */
function activeSection(pathname: string, shootGroups: Record<string, string>): string | null {
  const shoot = pathname.match(/^\/shoot\/([^/]+)/);
  if (shoot) {
    const group = shootGroups[shoot[1]];
    return group ? `/${group}` : null;
  }
  return NAV_LINKS.find((l) => pathname.startsWith(l.href))?.href ?? null;
}

/**
 * Nav — fixed, transparent, on every page.
 * Left: name (links home). Right: section links, current one underlined.
 * Mobile: hamburger → full-screen overlay.
 */
interface NavProps {
  name: string;
  /** Shoot id → group id (from getShootGroups), passed in so the config stays server-side. */
  shootGroups: Record<string, string>;
}

export default function Nav({ name, shootGroups }: NavProps) {
  const pathname = usePathname();
  const active = activeSection(pathname, shootGroups);
  const [menuOpen, setMenuOpen] = useState(false);

  // While the mobile menu is open: lock page scroll, close on Escape
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const close = () => setMenuOpen(false);
  const textShadow = "0 1px 6px rgba(0,0,0,0.9), 0 0 20px rgba(0,0,0,0.5)";

  return (
    <>
      <nav
        style={{
          position: "fixed",
          inset: "0 0 auto 0",
          zIndex: Z.nav,
          background:
            "linear-gradient(to bottom, rgba(17,17,17,0.6) 0%, rgba(17,17,17,0.25) 70%, transparent 100%)",
        }}
        className="flex items-start justify-between px-6 py-5 md:px-10 md:py-7"
      >
        <Link
          href="/"
          onClick={close}
          className="uppercase opacity-90 transition-opacity duration-200 hover:opacity-100"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(16px, 1.8vw, 20px)",
            letterSpacing: "0.14em",
            textShadow,
          }}
        >
          {name}
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = active === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`label transition-opacity duration-200 hover:opacity-100 ${
                  isActive ? "opacity-100 underline decoration-1 underline-offset-[6px]" : "opacity-75"
                }`}
                style={{ color: "var(--white)", letterSpacing: "0.22em", textShadow }}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Mobile hamburger */}
        <button
          className="flex flex-col gap-[5px] p-1 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {[
            { rotate: 45, y: 6 },
            { opacity: 0 },
            { rotate: -45, y: -6 },
          ].map((openState, i) => (
            <motion.span
              key={i}
              animate={menuOpen ? openState : { rotate: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="block h-px w-5"
              style={{ backgroundColor: "var(--white)" }}
            />
          ))}
        </button>
      </nav>

      {/* Mobile overlay — sits under the nav bar, so the hamburger doubles as the close button */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="fixed inset-0 flex flex-col items-center justify-center gap-10"
            style={{ zIndex: Z.navOverlay, backgroundColor: "var(--black)" }}
          >
            {NAV_LINKS.map((link, i) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.06, duration: 0.5, ease: EASE_OUT }}
              >
                <Link
                  href={link.href}
                  onClick={close}
                  aria-current={active === link.href ? "page" : undefined}
                  className="text-5xl transition-colors duration-200"
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 300,
                    letterSpacing: "0.05em",
                    color: active === link.href ? "var(--white)" : "var(--silver)",
                  }}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
