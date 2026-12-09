import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // fully static site: `next build` writes /out, deployable on any static host
  output: 'export',
  // GitHub Pages serves project sites from /<repo>
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
