import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    qualities: [75, 90],
  },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default config;
