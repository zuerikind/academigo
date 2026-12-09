import sitemap from "../sitemap";

// Plain fallback sitemap: same URL source as /sitemap.xml, only <loc> (no lastmod, no hreflang alternates).
export const dynamic = "force-static";

export function GET() {
  const locs = sitemap().map((e) => `<url><loc>${e.url.replace(/&/g, "&amp;")}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
