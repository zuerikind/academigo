import type { MetadataRoute } from "next";
import { articles } from "@/content/ratgeber/meta";
import { gymiPages, mathCheckStart } from "@/config/gymi";
import { locales } from "@/lib/i18n/config";
import { absoluteUrl } from "@/lib/seo";

/** Only indexable, canonical URLs. Dates come from content, not from build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  // Every page exists in both languages under the same path after /de or /en.
  const both = (rest: string, lastModified?: string) => {
    const languages = Object.fromEntries([...locales.map((l) => [`${l}-CH`, absoluteUrl(`/${l}${rest}`)]), ["x-default", absoluteUrl(`/de${rest}`)]]);
    return locales.map((l) => ({ url: absoluteUrl(`/${l}${rest}`), ...(lastModified ? { lastModified } : {}), alternates: { languages } }));
  };
  // The German level page is noindex while it only hands over to an external check; the English one stays.
  const moved = (["langgymnasium", "kurzgymnasium"] as const).filter((level) => mathCheckStart(level).external).map((level) => `/de/gymi-mathe-check/${level}`);
  return [
    ...both(""),
    ...gymiPages.flatMap((page) => {
      const rest = page.path.replace(/^\/de/, "");
      const entries = both(rest, page.updated);
      return moved.includes(page.path) ? entries.filter((e) => e.url.includes("/en/")) : entries;
    }),
    ...articles.flatMap((article) => both(`/ratgeber/${article.slug}`, article.updated)),
  ];
}
