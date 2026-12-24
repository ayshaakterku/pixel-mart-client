import type { NextConfig } from "next";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const apiUrl = (configuredApiUrl || "http://localhost:5000").replace(/\/+$/, "");

// The /api/auth rewrite is compiled at build time. Fail the Vercel build instead
// of silently shipping a production site that proxies auth to localhost.
if (
  process.env.VERCEL &&
  (!configuredApiUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(configuredApiUrl))
) {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be set to the deployed Express API origin (no trailing slash) when building on Vercel.",
  );
}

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
