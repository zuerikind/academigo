import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { ogImageSize } from "@/lib/og-card";
import type { Dictionary } from "@/messages/types";
import type { Locale } from "@/lib/i18n/config";

const organizationId = `${siteConfig.domain}/#organization`;
const websiteId = `${siteConfig.domain}/#website`;

export const absoluteUrl = (path: string) => `${siteConfig.domain}${path}`;

/** Site-wide defaults. Canonical and Open Graph are set per page. */
export function buildSiteMetadata(dict: Dictionary): Metadata {
  const verification: Metadata["verification"] = {};
  if (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION) {
    verification.google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  }

  return {
    metadataBase: new URL(siteConfig.domain),
    title: {
      default: dict.meta.title,
      template: dict.meta.titleTemplate,
    },
    description: dict.meta.description,
    applicationName: siteConfig.brand,
    authors: [{ name: siteConfig.brand, url: siteConfig.domain }],
    creator: siteConfig.brand,
    publisher: siteConfig.brand,
    category: dict.meta.category,
    manifest: "/site.webmanifest",
    appleWebApp: {
      capable: true,
      title: siteConfig.brand,
      statusBarStyle: "default",
    },
    formatDetection: { telephone: false },
    icons: {
      icon: [{ url: "/icon.png", type: "image/png" }],
      apple: [{ url: "/apple-icon.png", type: "image/png" }],
    },
    verification,
  };
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
  ogTitle,
  index = true,
  type = "website",
  languages,
}: {
  locale: Locale;
  /** Path including locale, e.g. /de/ratgeber */
  path: string;
  /** Omit to use the site default title. */
  title?: string;
  description: string;
  ogTitle?: string;
  index?: boolean;
  type?: "website" | "article";
  languages?: Record<string, string>;
}): Metadata {
  const image = {
    url: `/${locale}/opengraph-image`,
    width: ogImageSize.width,
    height: ogImageSize.height,
    type: "image/png",
  };
  const shareTitle = ogTitle ?? title;
  // Every public page exists in both languages under the same path after /de or /en.
  const rest = path.replace(/^\/(de|en)(?=\/|$)/, "");
  const pair = index && !languages && rest !== path
    ? { "de-CH": absoluteUrl(`/de${rest}`), "en-CH": absoluteUrl(`/en${rest}`), "x-default": absoluteUrl(`/de${rest}`) }
    : languages;

  return {
    ...(title ? { title } : {}),
    description,
    robots: {
      index,
      follow: true,
      googleBot: {
        index,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: { canonical: absoluteUrl(path), languages: pair },
    openGraph: {
      type,
      locale: locale === "de" ? "de_CH" : "en_CH",
      url: absoluteUrl(path),
      siteName: siteConfig.brand,
      title: shareTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [image.url],
    },
  };
}

export function buildSiteGraph(locale: Locale, dict: Dictionary) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": organizationId,
        name: siteConfig.brand,
        url: siteConfig.domain,
        logo: absoluteUrl("/brand/logo-full.png"),
        email: siteConfig.seo.email,
        telephone: siteConfig.seo.telephone,
        description: dict.meta.description,
        areaServed: { "@type": "Country", name: "Switzerland" },
        sameAs: [...siteConfig.seo.sameAs],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteConfig.domain,
        name: siteConfig.brand,
        inLanguage: locale === "de" ? "de-CH" : "en",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(article: {
  path: string;
  title: string;
  description: string;
  published: string;
  updated: string;
  locale?: Locale;
}) {
  const en = article.locale === "en";
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    inLanguage: en ? "en" : "de-CH",
    datePublished: article.published,
    dateModified: article.updated,
    mainEntityOfPage: absoluteUrl(article.path),
    image: absoluteUrl(`/${en ? "en" : "de"}/opengraph-image`),
    author: { "@type": "Organization", name: siteConfig.brand, url: siteConfig.domain },
    publisher: { "@id": organizationId },
  };
}

export function serviceJsonLd(service: {
  path: string;
  name: string;
  description: string;
  offers: { name: string; priceChf: number }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: absoluteUrl(service.path),
    provider: { "@id": organizationId },
    areaServed: { "@type": "AdministrativeArea", name: "Kanton Zürich" },
    offers: service.offers.map((o) => ({
      "@type": "Offer",
      name: o.name,
      price: o.priceChf,
      priceCurrency: "CHF",
    })),
  };
}
