import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site.config';
import { localeMeta } from '@/i18n/config';
import { routing } from '@/i18n/routing';

/** Empty until the production domain is verified and configured. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.url) return [];

  const origin = siteConfig.url;
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[localeMeta[locale].htmlLang] = `${origin}/${locale}`;
  }
  languages['x-default'] = `${origin}/${routing.defaultLocale}`;

  return routing.locales.map((locale) => ({
    url: `${origin}/${locale}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }));
}
