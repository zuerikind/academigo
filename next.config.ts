import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the invented preview data of /instaadmin is read with fs at runtime
  outputFileTracingIncludes: { "/instaadmin": ["./lib/instaadmin/fixture/**"], "/api/instaadmin/**": ["./lib/instaadmin/fixture/**"] },
  async redirects() {
    return [
      { source: "/", destination: "/de", permanent: true },
    ];
  },
};

export default nextConfig;
