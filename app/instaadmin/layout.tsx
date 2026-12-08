import type { Metadata, Viewport } from "next";
import "../globals.css";

export const metadata: Metadata = { title: "Instagram-Admin", robots: { index: false, follow: false, nocache: true } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased" style={{ fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif" }}>{children}</body>
    </html>
  );
}
