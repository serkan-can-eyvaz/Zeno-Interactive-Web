'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks which observed section is currently in the middle of the viewport.
 * Returns the id of the active section (starts as the first one).
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? '');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visible.set(id, entry.intersectionRatio);
          } else {
            visible.delete(id);
          }
        }

        // Pick the visible section closest to the top of the observed band.
        let next: string | undefined;
        let bestTop = Number.POSITIVE_INFINITY;
        for (const id of visible.keys()) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top;
          if (top < bestTop) {
            bestTop = top;
            next = id;
          }
        }
        if (next) setActive(next);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    );

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    elements.forEach((el) => observer.observe(el));

    // The footer (last section) is shorter than the observation band, so activate it
    // explicitly when the visitor reaches the bottom of the page.
    const lastId = ids[ids.length - 1];
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const doc = document.documentElement;
        if (lastId && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
          setActive(lastId);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}
