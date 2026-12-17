import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.themealdb.com' },
    ],
  },
};

export default nextConfig;
