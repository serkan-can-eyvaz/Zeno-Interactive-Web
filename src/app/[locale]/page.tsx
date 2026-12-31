import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getGameCover, getVisibleGames } from '@/data/games';
import { FeaturedGames } from '@/components/homepage/FeaturedGames/FeaturedGames';
import { Hero } from '@/components/homepage/Hero/Hero';
import { StudioCulture } from '@/components/homepage/StudioCulture/StudioCulture';
import { StudioManifesto } from '@/components/homepage/StudioManifesto/StudioManifesto';
import { StudioPrinciples } from '@/components/homepage/StudioPrinciples/StudioPrinciples';
import { JsonLd } from '@/components/seo/JsonLd';
import type { AppLocale } from '@/i18n/config';
import { routing } from '@/i18n/routing';
import { buildStructuredData } from '@/lib/structured-data';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const tGames = await getTranslations({ locale, namespace: 'games' });
  const tMeta = await getTranslations({ locale, namespace: 'metadata' });
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  const structuredData = buildStructuredData({
    locale: locale as AppLocale,
    siteName: tMeta('siteName'),
    games: getVisibleGames().map((game) => ({
      title: game.title,
      description: tGames(`items.${game.descriptionKey}.description`),
      platforms: game.platforms,
      coverImage: getGameCover(game),
      statusLabel: tGames(`status.${game.status}`),
    })),
  });

  return (
    <>
      <JsonLd data={structuredData} nonce={nonce} />
      <Hero />
      <FeaturedGames />
      <StudioPrinciples />
      <StudioCulture />
      <StudioManifesto />
    </>
  );
}
