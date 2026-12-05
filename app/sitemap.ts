import type { MetadataRoute } from "next";
import { articles } from "@/content/ratgeber/meta";
import { gymiPages, mathCheckStart } from "@/config/gymi";
import { locales } from "@/lib/i18n/config";
import { absoluteUrl } from "@/lib/seo";

/** Only indexable, canonical URLs. Dates come from content, not from build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  const home = locales.map((locale) => ({
    url: absoluteUrl(`/${locale}`),
    alternates: {
      languages: Object.fromEntries(
        locales.map((l) => [`${l}-CH`, absoluteUrl(`/${l}`)]),
      ),
    },
  }));
  // A level page that only hands over to an external check is noindex.
  const moved = (["langgymnasium", "kurzgymnasium"] as const).filter((level) => mathCheckStart(level).external).map((level) => `/de/gymi-mathe-check/${level}`);
  const pages = gymiPages.filter((page) => !moved.includes(page.path)).map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: page.updated,
  }));
  const posts = articles.map((article) => ({
    url: absoluteUrl(`/de/ratgeber/${article.slug}`),
    lastModified: article.updated,
  }));
  return [...home, ...pages, ...posts];
}
