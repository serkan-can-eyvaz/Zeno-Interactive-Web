import { siteConfig } from '@/config/site.config';
import { socialConfig } from '@/config/social.config';
import { localeMeta, type AppLocale } from '@/i18n/config';
import { absoluteUrl } from '@/lib/seo';

export interface StructuredGame {
  title: string;
  description: string;
  platforms: string[];
  coverImage: string;
  statusLabel: string;
}

/**
 * JSON-LD graph: Organization, WebSite and one VideoGame entry per visible game.
 * Absolute URLs are only emitted once NEXT_PUBLIC_SITE_URL is configured — no fake origins.
 */
export function buildStructuredData({
  locale,
  siteName,
  games,
}: {
  locale: AppLocale;
  siteName: string;
  games: StructuredGame[];
}) {
  const origin = siteConfig.url || undefined;
  const organizationId = origin ? `${origin}/#organization` : '#organization';
  const websiteId = origin ? `${origin}/#website` : '#website';

  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': organizationId,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    ...(origin
      ? {
          url: origin,
          logo: absoluteUrl(siteConfig.images.logo.src),
          image: absoluteUrl(siteConfig.images.ogImage.src),
        }
      : {}),
    ...(socialConfig.length > 0 ? { sameAs: socialConfig.map((social) => social.href) } : {}),
    ...(siteConfig.contactEmail ? { email: siteConfig.contactEmail } : {}),
  };

  const website: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: siteName,
    ...(origin ? { url: `${origin}/${locale}` } : {}),
    inLanguage: localeMeta[locale].htmlLang,
    publisher: { '@id': organizationId },
  };

  const graph: Record<string, unknown>[] = [organization, website];

  for (const game of games) {
    const image = absoluteUrl(game.coverImage);
    graph.push({
      '@type': 'VideoGame',
      name: game.title,
      description: game.description,
      gamePlatform: game.platforms,
      applicationCategory: 'Game',
      ...(image ? { image } : {}),
      ...(origin ? { url: `${origin}/${locale}#games` } : {}),
      ...(game.statusLabel ? { creativeWorkStatus: game.statusLabel } : {}),
      publisher: { '@id': organizationId },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
