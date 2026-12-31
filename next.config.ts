import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Static security headers.
 * The Content-Security-Policy itself is generated per request (with a nonce) in `src/proxy.ts`.
 */
const securityHeaders: { key: string; value: string }[] = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  ...(isProduction
    ? [
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=63072000; includeSubDomains; preload',
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
  // Keep the repository clean: don't auto-generate AGENTS.md on `next dev`.
  agentRules: false,
  // No dev-only overlay badge in the bottom corner (cleaner manual review).
  devIndicators: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
    agentUpgrade: false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // No remote patterns: every image is a local, versioned asset under /public/assets.
    dangerouslyAllowSVG: false,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Unhashed static assets: cache for a day, revalidate in the background.
        // When replacing an asset, use a new file name (or purge the CDN/proxy cache).
        source: '/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=604800, immutable',
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
