import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { Analytics } from "@/components/analytics/Analytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { htmlLang, isLocale, locales } from "@/lib/i18n/config";
import { buildSiteMetadata, buildSiteGraph } from "@/lib/seo";
import "../globals.css";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: "#1E3A5F",
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  return buildSiteMetadata(getDictionary(raw));
}

export default async function RootLayout({ children, params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  return (
    <html
      lang={htmlLang[raw]}
      className={`${inter.variable} ${manrope.variable} h-full scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col font-sans antialiased text-academy-navy bg-white"
        suppressHydrationWarning
      >
        {/* Framer Motion server-renders sections at opacity:0; show them without JS. */}
        <JsonLd data={buildSiteGraph(raw, getDictionary(raw))} />
        {children}
        <Analytics dict={getDictionary(raw).consent} />
      </body>
    </html>
  );
}
