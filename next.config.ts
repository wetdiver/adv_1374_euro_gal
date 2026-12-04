import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are shrunk in the browser before upload, so a few MB is plenty.
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  poweredByHeader: false,
};

export default nextConfig;
