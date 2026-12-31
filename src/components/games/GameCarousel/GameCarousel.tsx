'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { GameCard } from '@/components/games/GameCard/GameCard';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/utils';
import type { CarouselItem } from '@/types/game';

interface GameCarouselProps {
  items: CarouselItem[];
  kicker: string;
  intro: string;
}

function getSlides(track: HTMLElement): HTMLElement[] {
  return Array.from(track.querySelectorAll<HTMLElement>('[data-slide]'));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Horizontal, snap-based game showcase.
 * - Cards fill the row when there are few and scroll horizontally when there are many.
 * - Arrow buttons and dots are only rendered while the track actually overflows.
 * - Native touch swipe, keyboard arrows, Home/End, and reduced-motion aware smooth scrolling.
 */
export function GameCarousel({ items, kicker, intro }: GameCarouselProps) {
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
    <div className={cn('flex-col gap-5', className)}>
      <div className="flex items-center gap-3">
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
      className="reveal relative border-t border-border/70 bg-background py-[var(--section-space)]"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(180px,220px)_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[minmax(200px,240px)_minmax(0,1fr)] xl:gap-12">
          <div className="flex flex-col gap-5 self-center">
            <h2 id="games-heading" className="section-label max-w-[15rem]">
              {kicker}
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary xl:max-w-[16rem]">
              {intro}
            </p>
            {overflowing && renderControls('hidden lg:flex')}
          </div>

          <div className="min-w-0">
            <div
              ref={trackRef}
              role="region"
              aria-roledescription="carousel"
              aria-label={t('carousel.label')}
              tabIndex={0}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              className={cn(
                'no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1',
                'mx-[calc(var(--container-pad)*-1)] scroll-pl-[var(--container-pad)] px-[var(--container-pad)]',
                'lg:mx-0 lg:scroll-pl-0 lg:gap-5 lg:px-0',
              )}
            >
              {items.map((item, index) => (
                <GameCard key={item.id} item={item} index={index} total={items.length} />
              ))}
            </div>

            {overflowing && (
              <div className="mt-6 flex items-center justify-between gap-4 lg:hidden">
                {renderControls('flex')}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
