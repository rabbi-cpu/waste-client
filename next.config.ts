import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Proxy all API traffic through the Next.js origin so Better Auth cookies
  // (including OAuth state cookies) are first-party and the browser never
  // makes cross-site requests to the Express backend.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://waste-server.vercel.app/api/:path*",
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
