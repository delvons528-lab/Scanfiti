import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.SCANFITI_NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  reactStrictMode: true,
  allowedDevOrigins: ["127.0.0.1"],
  transpilePackages: ["@scanfiti/shared", "@scanfiti/triage-engine", "@scanfiti/dicom"],
};

export default nextConfig;
