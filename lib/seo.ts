import type { Metadata } from "next";
import { siteConfig } from "@/content/portfolio.config";

interface PageMetaOptions {
  /** Page name, e.g. "Analog". Omit for the homepage. */
  title?: string;
  description: string;
  /** Path of the page, e.g. "/analog". */
  path: string;
}

/**
 * Consistent metadata for every page: title, description, canonical URL and
 * link-preview fields. Preview images come from each route's opengraph-image.tsx.
 */
export function pageMeta({ title, description, path }: PageMetaOptions): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} | ${siteConfig.tagline}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

/** First sentence of a paragraph, for short descriptions. */
export function firstSentence(text: string): string {
  return text.match(/^.*?\.(\s|$)/)?.[0].trim() ?? text;
}

/** schema.org data so search engines understand whose portfolio this is. */
export function structuredData() {
  const { name, url, bio, contact } = siteConfig;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url}/#website`, name, url, publisher: { "@id": `${url}/#person` } },
      {
        "@type": "Person",
        "@id": `${url}/#person`,
        name,
        url,
        jobTitle: "Photographer",
        description: firstSentence(bio.paragraphs[0]),
        image: `${url}${bio.image}`,
        email: `mailto:${contact.email}`,
        sameAs: [`https://instagram.com/${contact.instagram}`],
        homeLocation: { "@type": "Place", name: "New York City" },
        alumniOf: [
          { "@type": "CollegeOrUniversity", name: "Parsons School of Design" },
          { "@type": "CollegeOrUniversity", name: "The New School" },
        ],
      },
    ],
  };
}

/** "A, B and C" */
export function listTitles(items: { title: string }[]): string {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(items.map((i) => i.title));
}
