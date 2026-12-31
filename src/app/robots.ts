import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site.config';

/**
 * Indexing is opt-in: blocked unless NEXT_PUBLIC_ALLOW_INDEXING=true AND a real
 * NEXT_PUBLIC_SITE_URL is configured.
 */
export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.allowIndexing || !siteConfig.url) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
