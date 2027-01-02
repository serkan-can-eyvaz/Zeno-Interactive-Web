'use client';

import Image from 'next/image';
import {
  ArrowRight,
  BadgeCheck,
  Download,
  Hourglass,
  Megaphone,
  Monitor,
  Rocket,
  Settings,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type { CarouselItem, GameCardView, GameStatus } from '@/types/game';

const STATUS_ICONS: Record<GameStatus, LucideIcon> = {
  'coming-soon': Hourglass,
  'in-development': Settings,
  announced: Megaphone,
  'demo-available': Download,
  'early-access': Rocket,
  released: BadgeCheck,
};

const PLATFORM_ICONS: Record<string, LucideIcon> = {
  PC: Monitor,
};

interface GameCardProps {
  item: CarouselItem;
  index: number;
  total: number;
}

/**
 * Angled, geometric showcase card driven entirely by `CarouselItem` data (REV06).
 * Geometry: the body is a clipped parallelogram; `.game-card__content` keeps every text,
 * icon and badge away from the slanted edges. Text is never transformed or skewed.
 */
export function GameCard({ item, index, total }: GameCardProps) {
  if (item.kind === 'upcoming') {
    return (
      <article
        className="game-card"
        data-kind="upcoming"
        data-surface="dark"
        data-slide
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} / ${total}`}
      >
        <div className="game-card__body">
          <div className="game-card__shade" aria-hidden />
          <div className="game-card__content relative z-10 flex h-full flex-col justify-between gap-4">
            <div className="min-w-0">
              <span
                aria-hidden
                className="inline-flex size-9 items-center justify-center border border-primary/50 bg-background/60 text-primary sm:size-10"
              >
                <Sparkles className="size-5" />
              </span>
              <h3 className="mt-3 font-display text-lg leading-tight font-semibold text-text-primary sm:mt-4 sm:text-2xl">
                {item.title}
              </h3>
              <p className="mt-1.5 max-w-sm text-sm leading-snug text-text-secondary sm:mt-2 sm:text-[0.9375rem] sm:leading-relaxed">
                {item.description}
              </p>
            </div>
            <p className="text-[0.6875rem] font-medium tracking-[0.22em] text-text-secondary/70 uppercase">
              Zeno Interactive
            </p>
          </div>
        </div>
      </article>
    );
  }

  return <GameTile game={item} index={index} total={total} />;
}

function GameTile({ game, index, total }: { game: GameCardView; index: number; total: number }) {
  const labels = useTranslations('games');
  const StatusIcon = STATUS_ICONS[game.status];
  const featured = game.featured;
  const capsule = game.coverLayout === 'capsule';

  const bottomRow = (
    <div
      className={cn(
        'flex flex-wrap items-center gap-y-2',
        // Capsule cards (REV07-R1): platforms and status form one compact, left-aligned meta row.
        capsule ? 'justify-start gap-x-3' : 'justify-between gap-x-4 gap-y-3',
      )}
    >
      <ul
        className={cn(
          'flex flex-wrap items-center gap-y-1',
          capsule ? 'gap-x-3' : 'gap-x-4 gap-y-1.5',
        )}
        aria-label={game.platforms.join(', ')}
      >
        {game.platforms.map((platform) => {
          const Icon = PLATFORM_ICONS[platform];
          return (
            <li
              key={platform}
              className={cn(
                'inline-flex items-center text-xs font-semibold tracking-[0.14em] text-text-primary/90 uppercase',
                capsule ? 'gap-1' : 'gap-1.5',
              )}
            >
              {Icon && (
                <Icon
                  aria-hidden
                  className={cn('text-primary-hover', capsule ? 'size-3.5' : 'size-4')}
                />
              )}
              {platform}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center rounded-sm border font-medium',
            capsule ? 'gap-1 px-2 py-1 text-xs leading-none' : 'gap-1.5 px-2.5 py-1.5 text-xs',
            featured
              ? 'border-primary/60 bg-primary/20 text-text-primary'
              : 'border-border/80 bg-background/70 text-text-primary',
          )}
        >
          <StatusIcon
            aria-hidden
            className={cn('text-primary-hover', capsule ? 'size-3.5' : 'size-4')}
          />
          {game.statusLabel}
        </span>

        {game.steamUrl && (
          <a
            href={game.steamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary min-h-9! px-4! py-2! text-sm!"
          >
            {labels('card.viewOnSteam')}
            <ArrowRight aria-hidden className="size-4" />
          </a>
        )}
      </div>
    </div>
  );

  const coverSizes = capsule
    ? '(min-width: 1440px) 600px, (min-width: 1024px) 360px, (min-width: 640px) 62vw, 86vw'
    : featured
      ? '(min-width: 1920px) 1000px, (min-width: 1024px) 56vw, (min-width: 640px) 60vw, 88vw'
      : '(min-width: 1920px) 540px, (min-width: 1024px) 32vw, (min-width: 640px) 38vw, 84vw';
  // Decorative full-card extension: always the full card width, so it requests the larger step.
  const backdropSizes = featured
    ? '(min-width: 1920px) 1000px, (min-width: 1024px) 56vw, (min-width: 640px) 88vw, 96vw'
    : '(min-width: 1920px) 540px, (min-width: 1024px) 32vw, (min-width: 640px) 88vw, 96vw';

  return (
    <article
      className="game-card"
      data-kind="game"
      // Artwork-backed dark island: cover colours, shade and overlay text stay as designed in
      // both themes (text contrast on media is independent of the page theme).
      data-surface="dark"
      data-featured={featured || undefined}
      data-cover-layout={capsule ? 'capsule' : undefined}
      data-slide
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} / ${total}`}
    >
      <div className="game-card__body">
        {capsule ? (
          <>
            {/* Ambient extension (REV07-R1): the capsule's own pixels fill the whole card as a
                magnified, softly blurred layer so the artwork continues to every geometric edge
                — no flat black panel and no newly generated or redrawn asset. */}
            <div className="game-card__capsule-backdrop" aria-hidden>
              <Image
                src={game.coverImage}
                alt=""
                fill
                sizes={backdropSizes}
                className="game-card__capsule-backdrop-img"
              />
            </div>
            {/* Official key art: native aspect ratio, never stretched and never cropped at the
                face or logo, feathered where it melts into the extension (no visible seam). */}
            <div className="game-card__capsule-media">
              <Image
                src={game.coverImage}
                alt={labels('card.coverAlt', { title: game.title })}
                fill
                sizes={coverSizes}
                className="game-card__media game-card__media--capsule"
              />
            </div>
          </>
        ) : (
          <Image
            src={game.coverImage}
            alt={labels('card.coverAlt', { title: game.title })}
            fill
            sizes={coverSizes}
            className="game-card__media"
          />
        )}
        <div className="game-card__shade" aria-hidden />

        {capsule ? (
          <div className="game-card__content game-card__content--capsule relative z-10 flex h-full flex-col justify-end gap-3">
            {/* The capsule artwork already contains the official game logo: the HTML heading
                stays for screen readers and SEO but is not rendered a second time visually. */}
            <h3 className="sr-only">{game.title}</h3>
            <p className="max-w-[34rem] text-sm leading-snug text-text-primary/90 sm:text-[0.9375rem] sm:leading-relaxed lg:leading-snug xl:text-base xl:leading-relaxed">
              {game.description}
            </p>
            {bottomRow}
          </div>
        ) : (
          <div className="game-card__content relative z-10 flex h-full flex-col justify-between gap-3">
            {/* Title block */}
            <div className="min-w-0">
              {game.logoImage ? (
                <Image
                  src={game.logoImage}
                  alt=""
                  width={240}
                  height={84}
                  className="h-auto w-[45%] max-w-[220px] object-contain object-left"
                />
              ) : featured ? (
                <div>
                  {game.subtitle && (
                    <p className="font-display text-[0.6875rem] font-medium tracking-[0.28em] text-text-secondary uppercase sm:text-xs lg:text-sm lg:tracking-[0.3em]">
                      {game.subtitle}
                    </p>
                  )}
                  <h3 className="mt-1.5 font-display text-[clamp(1.5rem,2.9vw,3rem)] leading-[1.02] font-bold tracking-[-0.02em] text-text-primary sm:mt-2">
                    {game.title}
                  </h3>
                </div>
              ) : (
                <h3 className="font-display text-xl leading-tight font-bold tracking-tight text-text-primary sm:text-2xl">
                  {game.title}
                </h3>
              )}

              <p
                className={cn(
                  'mt-2 text-text-primary/80 sm:mt-3',
                  featured
                    ? 'max-w-[34rem] text-sm leading-snug sm:text-[0.9375rem] sm:leading-relaxed lg:text-base'
                    : 'text-sm leading-snug sm:leading-relaxed',
                )}
              >
                {game.description}
              </p>
            </div>

            {bottomRow}
          </div>
        )}
      </div>
    </article>
  );
}
