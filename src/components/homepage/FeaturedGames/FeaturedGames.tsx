import { getTranslations } from 'next-intl/server';
import { siteConfig } from '@/config/site.config';
import { getGameCover, getVisibleGames } from '@/data/games';
import { GameCarousel } from '@/components/games/GameCarousel/GameCarousel';
import type { CarouselItem } from '@/types/game';

/**
 * Featured games showcase.
 * Builds the carousel view-model from `src/data/games.ts` + localization messages, so adding a
 * game never requires touching a component.
 */
export async function FeaturedGames() {
  const t = await getTranslations('games');

  const items: CarouselItem[] = getVisibleGames().map((game) => ({
    kind: 'game',
    id: game.id,
    slug: game.slug,
    title: game.title,
    ...(game.subtitle ? { subtitle: game.subtitle } : {}),
    description: t(`items.${game.descriptionKey}.description`),
    status: game.status,
    statusLabel: t(`status.${game.status}`),
    coverImage: getGameCover(game),
    coverLayout: game.coverLayout ?? 'cover',
    ...(game.logoImage ? { logoImage: game.logoImage } : {}),
    platforms: game.platforms,
    ...(game.steamUrl ? { steamUrl: game.steamUrl } : {}),
    ...(game.trailerUrl ? { trailerUrl: game.trailerUrl } : {}),
    featured: game.featured,
  }));

  if (siteConfig.games.showUpcomingCard) {
    items.push({
      kind: 'upcoming',
      id: 'upcoming',
      title: t('upcoming.title'),
      description: t('upcoming.description'),
    });
  }

  return (
    <GameCarousel items={items} kicker={t('kicker')} heading={t('heading')} intro={t('intro')} />
  );
}
