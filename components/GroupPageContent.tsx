"use client";

import { motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio.config";
import SquareTile from "./SquareTile";

/** Group landing page (/analog, /digital): one square tile per shoot, in config order. */
export default function GroupPageContent({ groupId }: { groupId: string }) {
  const group = siteConfig.groups.find((g) => g.id === groupId)!;

  const tiles = group.shoots.map((shoot) => ({
    title: shoot.title,
    href: `/shoot/${shoot.id}`,
    coverImage: shoot.coverImage,
  }));

  return (
    <main
      style={{
        backgroundColor: "var(--black)",
        minHeight: "100vh",
        paddingTop: "5rem",
        paddingBottom: "4rem",
      }}
    >
      <div
        style={{ maxWidth: "1400px", margin: "0 auto" }}
        className="px-6 md:px-10"
      >
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{
            fontFamily: "var(--font-cormorant), Georgia, serif",
            fontSize: "clamp(2rem, 4vw, 3.5rem)",
            fontWeight: 600,
            letterSpacing: "0.02em",
            color: "var(--white)",
            lineHeight: 0.95,
            marginBottom: "1.5rem",
            textTransform: "uppercase",
          }}
        >
          {group.title}
        </motion.h1>

        <div className="group-grid">
          {tiles.map((tile, i) => (
            <SquareTile key={tile.title} {...tile} index={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
