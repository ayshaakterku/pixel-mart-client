import type { NextConfig } from "next";

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    // Creators may save arbitrary https image links (direct link or imgBB), so
    // load them straight from the browser instead of proxying through Next's
    // optimizer (which would otherwise need an over-broad remote allowlist).
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        // Proxy Better Auth through the client origin so session cookies are first-party.
        source: "/api/auth/:path*",
        destination: `${apiUrl}/api/auth/:path*`,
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
