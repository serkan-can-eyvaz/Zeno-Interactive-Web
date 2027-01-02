export const GAME_STATUSES = [
  'coming-soon',
  'in-development',
  'announced',
  'demo-available',
  'early-access',
  'released',
] as const;

export type GameStatus = (typeof GAME_STATUSES)[number];

/**
 * Central game record. New games only require a new entry in `src/data/games.ts`
 * (plus message keys and a cover image) — no component changes.
 */
export interface Game {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  /** Key under the `games.items` namespace in `messages/*.json`. */
  descriptionKey: string;
  /** Path under /public. Falls back to the neutral placeholder when omitted. */
  coverImage?: string;
  /**
   * How the cover artwork is placed inside the card (REV07, composition REV07-R1):
   * - `cover` (default): full-bleed `object-fit: cover`, HTML title shown over the art.
   * - `capsule`: official key art with its own logo (e.g. Steam capsule). The same asset fills
   *   the whole card as a softly blurred ambient extension while the untouched capsule keeps its
   *   native aspect ratio on top (never stretched/cropped at the face or logo); the HTML title is
   *   visually hidden (screen-reader/SEO only) so the game name is never shown twice.
   */
  coverLayout?: 'cover' | 'capsule';
  heroImage?: string;
  logoImage?: string;
  platforms: string[];
  status: GameStatus;
  featured: boolean;
  steamUrl?: string;
  trailerUrl?: string;
  releaseDate?: string;
  sortOrder: number;
  visible: boolean;
}

/** Serializable view-model handed to the client carousel. */
export interface GameCardView {
  kind: 'game';
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  status: GameStatus;
  statusLabel: string;
  coverImage: string;
  coverLayout: 'cover' | 'capsule';
  logoImage?: string;
  platforms: string[];
  steamUrl?: string;
  trailerUrl?: string;
  featured: boolean;
}

/** Neutral slot for unannounced projects — never a fabricated game. */
export interface UpcomingCardView {
  kind: 'upcoming';
  id: 'upcoming';
  title: string;
  description: string;
}

export type CarouselItem = GameCardView | UpcomingCardView;
