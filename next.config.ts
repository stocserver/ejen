import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Coolify Docker image (see Dockerfile).
  output: "standalone",
};

export default nextConfig;
