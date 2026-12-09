import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Coolify Docker image (see Dockerfile).
  output: "standalone",
  // Inlined at build time; the footer hydrates with this year, then updates (see Footer.tsx).
  env: {
    BUILD_YEAR: String(new Date().getFullYear()),
  },
  // English has no prefix; Vietnamese and Traditional Chinese live under /vi and /zh-TW.
  i18n: {
    locales: ["en", "vi", "zh-TW"],
    defaultLocale: "en",
    // Browser-language detection on "/" is on by default (the option only accepts `false`).
  },
  // URLs from the previous site. Sources and destinations are locale-aware,
  // so /vi/products goes to /vi/brands.
  async redirects() {
    return [
      { source: "/products/:path*", destination: "/brands", statusCode: 301 },
      { source: "/clients", destination: "/about", statusCode: 301 },
      { source: "/blog/:path*", destination: "/", statusCode: 301 },
      { source: "/admin/:path*", destination: "/", statusCode: 301 },
    ];
  },
};

export default nextConfig;
