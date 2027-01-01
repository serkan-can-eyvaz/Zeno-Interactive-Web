'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { GameCard } from '@/components/games/GameCard/GameCard';
import { Container } from '@/components/ui/Container';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { cn } from '@/lib/utils';
import type { CarouselItem } from '@/types/game';

interface GameCarouselProps {
  items: CarouselItem[];
  kicker: string;
  heading: string;
  intro: string;
}

function getSlides(track: HTMLElement): HTMLElement[] {
  return Array.from(track.querySelectorAll<HTMLElement>('[data-slide]'));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Cinematic game showcase (REV06).
 * - Section header at the top: red kicker, strong heading and short intro; carousel controls
 *   sit at the top-right only while the track actually overflows.
 * - One full-width row of large angled cards underneath (no separate left title column).
 * - Native touch swipe, keyboard arrows, Home/End, and reduced-motion aware smooth scrolling.
 */
export function GameCarousel({ items, kicker, heading, intro }: GameCarouselProps) {
  const t = useTranslations('games');
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [overflowing, setOverflowing] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    setOverflowing(maxScroll > 2);
    setAtStart(track.scrollLeft <= 2);
    setAtEnd(track.scrollLeft >= maxScroll - 2);

    const trackLeft = track.getBoundingClientRect().left;
    let nearest = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    getSlides(track).forEach((slide, index) => {
      const distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = index;
      }
    });
    setActiveIndex(nearest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(track);

    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    };
  }, [measure]);

  const handleScroll = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = window.requestAnimationFrame(() => {
      frameRef.current = 0;
      measure();
    });
  }, [measure]);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = getSlides(track);
    const slide = slides[Math.max(0, Math.min(index, slides.length - 1))];
    if (!slide) return;

    const padding = Number.parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const target =
      track.scrollLeft +
      (slide.getBoundingClientRect().left - track.getBoundingClientRect().left - padding);

    track.scrollTo({
      left: Math.max(0, target),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        scrollToIndex(activeIndex - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        scrollToIndex(activeIndex + 1);
        break;
      case 'Home':
        event.preventDefault();
        scrollToIndex(0);
        break;
      case 'End':
        event.preventDefault();
        scrollToIndex(items.length - 1);
        break;
      default:
        break;
    }
  };

  const renderControls = (className?: string) => (
    <div className={cn('items-center gap-4', className)}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="carousel-arrow"
          aria-label={t('carousel.previous')}
          disabled={atStart}
          onClick={() => scrollToIndex(activeIndex - 1)}
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <button
          type="button"
          className="carousel-arrow"
          aria-label={t('carousel.next')}
          disabled={atEnd}
          onClick={() => scrollToIndex(activeIndex + 1)}
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>

      <div className="flex items-center" role="group" aria-label={t('carousel.goTo')}>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="carousel-dot"
            aria-label={`${t('carousel.goTo')} ${index + 1}: ${item.title}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => scrollToIndex(index)}
          />
        ))}
      </div>
    </div>
  );

  return (
    <section
      id="games"
      aria-labelledby="games-heading"
      className="reveal relative border-t border-border/70 bg-background-alt py-[clamp(1.5rem,2vw,2.25rem)]"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-3xl min-w-0">
            <SectionLabel>{kicker}</SectionLabel>
            <h2
              id="games-heading"
              className="mt-2.5 font-display text-[clamp(1.75rem,2.6vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.025em] text-text-primary"
            >
              {heading}
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {intro}
            </p>
          </div>

          {overflowing && renderControls('hidden shrink-0 lg:flex')}
        </div>

        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={t('carousel.label')}
          tabIndex={0}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className={cn(
            'mt-6 no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-1 lg:mt-7 lg:gap-6',
            'mx-[calc(var(--container-pad)*-1)] scroll-pl-[var(--container-pad)] px-[var(--container-pad)]',
            'lg:mx-0 lg:scroll-pl-0 lg:px-0',
          )}
        >
          {items.map((item, index) => (
            <GameCard key={item.id} item={item} index={index} total={items.length} />
          ))}
        </div>

        {overflowing && (
          <div className="mt-5 flex items-center justify-center lg:hidden">
            {renderControls('flex')}
          </div>
        )}
      </Container>
    </section>
  );
}
