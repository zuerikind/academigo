import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // /_next/ must stay crawlable, otherwise Google cannot render the pages.
  // Pages that must not be indexed carry a noindex meta tag instead.
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${siteConfig.domain}/sitemap-basic.xml`,
  };
}
