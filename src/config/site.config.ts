/**
 * Central site configuration.
 * Everything that identifies the brand or points at a replaceable asset lives here,
 * so the UI code never hard-codes URLs, image paths or contact details.
 */

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? '';
const normalizedSiteUrl = rawSiteUrl.replace(/\/+$/, '');

export const siteConfig = {
  name: 'Zeno Interactive',
  legalName: 'Zeno Interactive',
  /** Public origin, e.g. `https://zenointeractive.com`. Empty string when not configured. */
  url: normalizedSiteUrl,
  /** Indexing is opt-in: blocked in every environment until explicitly enabled. */
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? '',

  themeColor: '#080A0D',
  backgroundColor: '#080A0D',

  /**
   * Replaceable images. Swap the file at the same path (or change the path here) —
   * no component code needs to change. See `docs/asset-manifest.md`.
   */
  images: {
    logo: {
      src: '/assets/brand/logos/zeno-logo-white.png',
      width: 960,
      height: 246,
    },
    mark: {
      src: '/assets/brand/symbols/zeno-mark-white.png',
      width: 502,
      height: 438,
    },
    /** Hero artwork (placeholder crop — replace with final key art, ideally ≥ 1920px wide). */
    hero: {
      src: '/assets/homepage/hero/hero-artwork.webp',
      alt: '',
    },
    /** Studio / culture visual (placeholder — replace with a real studio visual). */
    culture: {
      src: '/assets/studio/culture-placeholder.webp',
      altKey: 'imageAlt',
    },
    /** Neutral cover used when a game has no `coverImage`. */
    gameCoverFallback: '/assets/placeholders/game-cover.webp',
    ogImage: {
      src: '/assets/social/og-image.png',
      width: 1200,
      height: 630,
    },
  },

  games: {
    /** Neutral "new worlds on the way" slot appended after real games when enabled. */
    showUpcomingCard: true,
  },
} as const;

export type SiteConfig = typeof siteConfig;
