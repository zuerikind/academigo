import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: "/de", permanent: true },
      // The Gymi section and the Ratgeber exist in German only.
      {
        source:
          "/en/:section(gymivorbereitung-zuerich|gymi-mathe-check|gymi-vorbereitungskurs-zuerich|gymi-nachhilfe-zuerich|ratgeber)/:path*",
        destination: "/de/:section/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
