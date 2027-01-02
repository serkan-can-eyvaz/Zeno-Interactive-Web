import { siteConfig } from '@/config/site.config';
import type { Game } from '@/types/game';

/**
 * Single source of truth for the game showcase.
 *
 * Only verified, real projects belong here. `Project Valoris` / `Project Echoes` from the
 * design reference are NOT real games and are intentionally absent.
 *
 * TODO(content): confirm the official title spelling ("Magic Card: Aetherion"), status and
 * platforms before launch. Steam URL is intentionally unset until the store page is verified —
 * the card renders no purchase/play button until `steamUrl` is provided.
 */
export const games: readonly Game[] = [
  {
    id: 'magic-card-aetherion',
    slug: 'magic-card-aetherion',
    title: 'Magic Card: Aetherion',
    subtitle: 'Magic Card',
    descriptionKey: 'magicCardAetherion',
    coverImage: '/assets/games/aetherion/aetherion-main-capsule-2k.webp',
    coverLayout: 'capsule',
    platforms: ['PC'],
    status: 'in-development',
    featured: true,
    sortOrder: 1,
    visible: true,
  },
];

/** Visible games, ordered for display. */
export function getVisibleGames(): Game[] {
  return games.filter((game) => game.visible).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getGameCover(game: Game): string {
  return game.coverImage ?? siteConfig.images.gameCoverFallback;
}

export function getFeaturedGame(): Game | undefined {
  return getVisibleGames().find((game) => game.featured);
}
