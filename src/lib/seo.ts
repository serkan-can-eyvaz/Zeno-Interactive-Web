import type { Metadata } from 'next';
import { siteConfig } from '@/config/site.config';
import { seoConfig } from '@/config/seo.config';
import { localeMeta, type AppLocale } from '@/i18n/config';
import { routing } from '@/i18n/routing';

export const localePath = (locale: string, path = ''): string => `/${locale}${path}`;

/** Absolute URL for `path`, or `undefined` while NEXT_PUBLIC_SITE_URL is not configured. */
export function absoluteUrl(path: string): string | undefined {
  if (!siteConfig.url) return undefined;
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`;
}

/** hreflang map for a locale-independent path (e.g. '' for home, '/blog/foo' later). */
export function buildLanguageAlternates(path = ''): Record<string, string> | undefined {
  if (!siteConfig.url) return undefined;

  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${siteConfig.url}/${locale}${path}`;
  }
  languages['x-default'] = `${siteConfig.url}/${routing.defaultLocale}${path}`;
  return languages;
}

interface PageMetadataInput {
  locale: AppLocale;
  /** Locale-independent path, e.g. '' for the homepage. */
  path?: string;
  title: string;
  description: string;
  /** Overrides the default OG image (relative path under /public). */
  ogImage?: { src: string; width: number; height: number };
  ogImageAlt: string;
  /** Future sub-pages use the title template; the homepage uses its full title. */
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
}

export function buildPageMetadata({
  locale,
  path = '',
  title,
  description,
  ogImage = siteConfig.images.ogImage,
  ogImageAlt,
  absoluteTitle = false,
  type = seoConfig.ogType,
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(localePath(locale, path));
  const languages = buildLanguageAlternates(path);
  const imageUrl = absoluteUrl(ogImage.src);
  const meta = localeMeta[locale];

  const otherLocales = routing.locales
    .filter((l) => l !== locale)
    .map((l) => localeMeta[l].ogLocale);

  return {
    metadataBase: siteConfig.url ? new URL(siteConfig.url) : undefined,
    title: absoluteTitle
      ? { absolute: title }
      : { absolute: title, template: seoConfig.titleTemplate },
    description,
    applicationName: siteConfig.name,
    alternates: {
      ...(canonical ? { canonical } : {}),
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      type,
      siteName: siteConfig.name,
      title,
      description,
      locale: meta.ogLocale,
      alternateLocale: otherLocales,
      ...(canonical ? { url: canonical } : {}),
      ...(imageUrl
        ? {
            images: [
              { url: imageUrl, width: ogImage.width, height: ogImage.height, alt: ogImageAlt },
            ],
          }
        : {}),
    },
    twitter: {
      card: seoConfig.twitterCard,
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
    robots: siteConfig.allowIndexing
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false },
    formatDetection: { telephone: false, email: false, address: false },
  };
}
