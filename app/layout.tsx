import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Mono, Lora } from "next/font/google";
import "@/styles/globals.css";
import Nav from "@/components/Nav";
import GrainOverlay from "@/components/GrainOverlay";
import MotionProvider from "@/components/MotionProvider";
import { siteConfig } from "@/content/portfolio.config";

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

const siteTitle = `${siteConfig.name} — ${siteConfig.tagline}`;

export const metadata: Metadata = {
  // Pages set just their own name ("Analog"); the template adds the site name.
  title: { default: siteTitle, template: `%s — ${siteConfig.name}` },
  description: siteConfig.bio.paragraphs[0],
  openGraph: {
    title: siteTitle,
    description: siteConfig.bio.paragraphs[0],
    images: [siteConfig.heroImages[0]],
  },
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
        {/* Without JavaScript, images can't report "loaded" — show them anyway */}
        <noscript>
          <style>{`.fade-image { opacity: 1 !important; }`}</style>
        </noscript>
        <MotionProvider>
          <GrainOverlay />
          <Nav />
          <div className="page-wrapper">{children}</div>
        </MotionProvider>
      </body>
    </html>
  );
}
