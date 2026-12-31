import type { NextConfig } from 'next';
import { redirectRules } from './lib/redirects';

// Files whose name or folder carries a hash of their content. public/_headers says the same to
// Cloudflare, which serves these without asking the Worker.
const FOREVER = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return redirectRules();
  },
  async rewrites() {
    return [{ source: '/api/docs', destination: '/api-docs' }];
  },
  async headers() {
    return [
      // The link headers come from proxy.ts; this covers the files served from public/.well-known.
      {
        source: '/.well-known/((?!search).*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=300' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
      { source: '/assets/:path*', headers: FOREVER },
      { source: '/sand/:path*', headers: FOREVER },
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
};

export default nextConfig;
