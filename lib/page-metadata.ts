import type { Metadata } from "next";

/** Confirmed contact for Impressum and privacy page; config/site.ts still carries the address of the existing home page. */
export const legalEmail = "omid@academigo.xyz";

/** German-only pilot pages: own title and canonical, kept out of search while the pilot runs. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = `https://www.academigo.xyz${path}`;
  return {
    title,
    description,
    keywords: null,
    alternates: { canonical: url },
    robots: { index: false, follow: false },
    openGraph: { type: "website", locale: "de_CH", url, siteName: "Academigo", title, description },
    twitter: { card: "summary", title, description },
  };
}
