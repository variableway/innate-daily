import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allows an isolated production build while a preview server uses .next.
  distDir: process.env.MIRA_NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
