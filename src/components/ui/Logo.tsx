'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';
import { siteConfig } from '@/config/site.config';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** Glyph colour of the logo lockup. */
export type LogoTone = 'light' | 'dark';

interface LogoProps {
  locale: string;
  /**
   * `light` — original white lockup with cool steel / platinum reflection (dark surfaces:
   *            dark hero-over-header, scrolled dark header, footer).
   * `dark`  — anthracite variant with silver / platinum reflection for light header surfaces
   *            (derived from the original PNG's alpha channel via CSS mask + `background-color`;
   *            no new asset). Chosen by the Header per actual surface (REV04 §9).
   */
  tone?: LogoTone;
  className?: string;
}

/** Visible one-shot reflection pass (ms) — mirrors `logo-reflection-*-once` in globals.css. */
const REFLECTION_ONCE_MS = 2400;

/**
 * Original Zeno Interactive logo lockup (never redrawn or re-typed) with the REV04
 * "Premium Metallic Specular Reflection" (see the logo block in `src/app/globals.css`).
 *
 * The PNG `siteConfig.images.logo.src` is used purely as an alpha mask (`mask-image`); the glyph
 * colour and every reflection layer are children painted inside it, so nothing can leave the
 * logo's visible pixels. The reflection is CSS-only (transform/opacity on gradient beams):
 * - Layer 01 base glyph · 02 broad metallic body · 03 specular core · 04 Z edge glint
 *   (derived edge mask) · 05 falloff envelope in the keyframes
 * - regions: Z symbol (full strength) → ZENO (balanced) → INTERACTIVE (lowest dose)
 * - auto loop: first pass 1.2 s after load, 2.4 s pass every 15 s
 * - hover / keyboard focus / theme change: single one-shot pass (`data-sweep`, 2.4 s) that
 *   replaces the loop instead of stacking on it; repeated triggers only extend the timer
 * - paused while the tab is hidden (`data-paused`) and disabled for `prefers-reduced-motion`
 */
export function Logo({ locale, tone = 'light', className }: LogoProps) {
  const { theme, hydrated } = useTheme();
  const [paused, setPaused] = useState(false);
  const [sweep, setSweep] = useState(false);
  const previousTheme = useRef<string | null>(null);
  const sweepTimer = useRef(0);

  // Starts one reflection pass; if a pass is already active the timer is only extended, so a
  // second animation is never layered on top of a running one.
  const triggerSweep = useCallback(() => {
    setSweep(true);
    window.clearTimeout(sweepTimer.current);
    sweepTimer.current = window.setTimeout(() => setSweep(false), REFLECTION_ONCE_MS);
  }, []);

  // Drop any pending timer on unmount.
  useEffect(() => () => window.clearTimeout(sweepTimer.current), []);

  // Theme change → one reflection pass in the new surface's palette (skips initial hydration sync).
  useEffect(() => {
    if (!hydrated) return;
    if (previousTheme.current === null) {
      previousTheme.current = theme;
      return;
    }
    if (previousTheme.current === theme) return;
    previousTheme.current = theme;
    triggerSweep();
  }, [theme, hydrated, triggerSweep]);

  // Pause the automatic loop while the browser tab is not visible.
  useEffect(() => {
    const update = () => setPaused(document.visibilityState === 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return (
    <Link
      href="/"
      locale={locale}
      className={cn('inline-flex shrink-0 items-center rounded-sm', className)}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') triggerSweep();
      }}
      onFocus={triggerSweep}
    >
      <span
        role="img"
        aria-label={siteConfig.name}
        data-tone={tone}
        data-sweep={sweep ? 'true' : undefined}
        data-paused={paused ? 'true' : undefined}
        className="brand-logo h-9 sm:h-10 xl:h-11"
      >
        {/* Layer 01 is this masked element itself (glyph colour); the spans below are the
            reflection layers, clipped by the parent alpha mask and the per-region clip-path. */}
        <span aria-hidden="true" className="brand-logo__fx brand-logo__fx--z">
          <span className="brand-logo__layer brand-logo__layer--broad" />
          <span className="brand-logo__layer brand-logo__layer--spec" />
          <span className="brand-logo__layer brand-logo__layer--edge" />
        </span>
        <span aria-hidden="true" className="brand-logo__fx brand-logo__fx--zeno">
          <span className="brand-logo__layer brand-logo__layer--broad" />
          <span className="brand-logo__layer brand-logo__layer--spec" />
        </span>
        <span aria-hidden="true" className="brand-logo__fx brand-logo__fx--inter">
          <span className="brand-logo__layer brand-logo__layer--broad" />
          <span className="brand-logo__layer brand-logo__layer--spec" />
        </span>
      </span>
    </Link>
  );
}
