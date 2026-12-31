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

/** Angled, geometric showcase card driven entirely by `CarouselItem` data. */
export function GameCard({ item, index, total }: GameCardProps) {
  if (item.kind === 'upcoming') {
    return (
      <article
        className="game-card"
        data-kind="upcoming"
        data-slide
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} / ${total}`}
      >
        <div className="game-card__body">
          <div className="game-card__shade" aria-hidden />
          <div className="relative z-10 flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
            <div>
              <span
                aria-hidden
                className="inline-flex size-10 items-center justify-center border border-border bg-background/60 text-primary"
              >
                <Sparkles className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-lg leading-tight font-semibold text-text-primary sm:text-xl">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.description}</p>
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

  return (
    <article
      className="game-card"
      data-kind="game"
      data-featured={featured || undefined}
      data-slide
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} / ${total}`}
    >
      <div className="game-card__body">
        <Image
          src={game.coverImage}
          alt={labels('card.coverAlt', { title: game.title })}
          fill
          sizes={
            featured
              ? '(min-width: 1024px) 540px, (min-width: 640px) 70vw, 88vw'
              : '(min-width: 1024px) 320px, (min-width: 640px) 60vw, 82vw'
          }
          className="game-card__media"
        />
        <div className="game-card__shade" aria-hidden />

        <div className="relative z-10 flex h-full flex-col justify-between gap-3 p-5 sm:p-6">
          {/* Title block */}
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
                <p className="font-display text-[0.8125rem] font-medium tracking-[0.3em] text-text-secondary uppercase">
                  {game.subtitle}
                </p>
              )}
              <h3 className="mt-1.5 font-display text-[clamp(1.375rem,2.3vw,2rem)] leading-[1.05] font-bold tracking-tight text-text-primary">
                {game.title}
              </h3>
            </div>
          ) : (
            <h3 className="max-w-[80%] font-display text-lg leading-tight font-semibold text-text-primary sm:text-xl">
              {game.title}
            </h3>
          )}

          {featured && (
            <p className="hidden max-w-[58%] text-sm leading-relaxed text-text-primary/80 sm:block">
              {game.description}
            </p>
          )}

          {/* Bottom row: platforms + status / store link */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ul className="flex items-center gap-3" aria-label={game.platforms.join(', ')}>
              {game.platforms.map((platform) => {
                const Icon = PLATFORM_ICONS[platform];
                return (
                  <li key={platform} className="text-text-primary/90">
                    {Icon ? (
                      <>
                        <Icon aria-hidden className="size-5" />
                        <span className="sr-only">{platform}</span>
                      </>
                    ) : (
                      <span className="text-xs font-medium tracking-wide uppercase">
                        {platform}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              {featured && game.steamUrl && (
                <a
                  href={game.steamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary min-h-10! px-4! py-2! text-sm!"
                >
                  {labels('card.viewOnSteam')}
                  <ArrowRight aria-hidden className="size-4" />
                </a>
              )}

              {!(featured && game.steamUrl) && (
                <span
                  className={cn(
                    'inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium',
                    featured
                      ? 'border-primary/60 bg-primary/20 text-text-primary'
                      : 'border-border/80 bg-background/70 text-text-primary',
                  )}
                >
                  <StatusIcon aria-hidden className="size-4 text-primary-hover" />
                  {game.statusLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
