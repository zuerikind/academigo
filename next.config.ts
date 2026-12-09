import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: "/de", permanent: true },
      // Google reads the plain sitemap; the old path points there for good. URL source stays app/sitemap.ts.
      { source: "/sitemap.xml", destination: "/sitemap-basic.xml", permanent: true },
    ];
  },
};

export default nextConfig;
