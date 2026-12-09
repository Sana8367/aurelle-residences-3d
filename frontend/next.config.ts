import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(process.cwd()),
  images: {
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: false,
  },
};

export default nextConfig;
