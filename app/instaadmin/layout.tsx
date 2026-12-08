import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "../globals.css";
import "./glass.css"; // Liquid Glass: loaded only for /instaadmin, scoped to .ia-app

const manrope = Manrope({ subsets: ["latin"], variable: "--ia-font", display: "swap" });

export const metadata: Metadata = { title: "Instagram-Admin", robots: { index: false, follow: false, nocache: true } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0F1F33" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH">
      <body className={`ia-app ${manrope.variable}`}>{children}</body>
    </html>
  );
}
