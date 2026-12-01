import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Mono, Lora } from "next/font/google";
import "@/styles/globals.css";
import Nav from "@/components/Nav";
import GrainOverlay from "@/components/GrainOverlay";
import MotionProvider from "@/components/MotionProvider";
import { pageMeta, structuredData } from "@/lib/seo";
import { siteConfig, getShootGroups } from "@/content/portfolio.config";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dm-mono",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  // Pages set just their own name ("Analog"); the template adds the site name.
  title: { default: `${siteConfig.name} | ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  ...pageMeta({ description: siteConfig.description, path: "/" }),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      // Keep page navigations instant despite `scroll-behavior: smooth` in globals.css
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${dmMono.variable} ${lora.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          // `<` escaped so the JSON can't close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c") }}
        />
        {/* Without JavaScript, images can't report "loaded" — show them anyway */}
        <noscript>
          <style>{`.fade-image { opacity: 1 !important; }`}</style>
        </noscript>
        <MotionProvider>
          <GrainOverlay />
          <Nav name={siteConfig.name} shootGroups={getShootGroups()} />
          <div className="page-wrapper">{children}</div>
        </MotionProvider>
      </body>
    </html>
  );
}
