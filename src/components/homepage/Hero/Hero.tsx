import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { siteConfig } from '@/config/site.config';
import { Container } from '@/components/ui/Container';
import { SectionLabel } from '@/components/ui/SectionLabel';

function rise(delayMs: number): CSSProperties {
  return { '--rise-delay': `${delayMs}ms` } as CSSProperties;
}

/**
 * Homepage hero — single integrated artwork composition (ZENO-WEB-001-REV02).
 *
 * Layer architecture (bottom → top, see `.hero-*` in globals.css):
 *   1. dark section base
 *   2. hero artwork (`hero-zeno-2k.webp`) — the approved final image, loaded once as
 *      the single hero background; its Z geometry, castle, waterfalls, knight and red
 *      leaves are part of the artwork itself. No second Z, mask, clip-path or extra
 *      decorative layer is drawn over it.
 *   3. light readability gradients over the artwork only (left copy side, thin top /
 *      bottom blends); the right side of the artwork is never darkened
 *   4. real HTML copy (label, 3-line H1, description, two CTAs)
 *
 * All copy, titles and buttons are real HTML — nothing is baked into an image.
 * The artwork is static (no entrance animation, no parallax). Mobile, portrait/tall
 * tablets: copy on the dark background, complete 16:9 artwork below it. Desktop
 * (lg+ and aspect ≥ 5/4): artwork fills the hero behind the copy, right-anchored so
 * the knight/castle stay at the right edge.
 */
export async function Hero() {
  const t = await getTranslations('hero');
  const locale = await getLocale();
  const { hero } = siteConfig.images;

  const heroStyle = {
    '--hero-focus-desktop': `${hero.focalPoint.desktop.x}% ${hero.focalPoint.desktop.y}%`,
    '--hero-focus-mobile': `${hero.focalPoint.mobile.x}% ${hero.focalPoint.mobile.y}%`,
  } as CSSProperties;

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      // Dark island: the approved artwork is identical in both themes and the copy/buttons keep
      // the dark-surface palette on top of it (the hero background itself never goes light).
      data-surface="dark"
      className="hero-section relative isolate overflow-hidden bg-background"
      style={heroStyle}
    >
      {/* Copy — real HTML, above the artwork */}
      <Container className="relative z-10">
        <div className="hero-copy">
          <div className="hero-copy__inner hero-rise" style={rise(0)}>
            <SectionLabel>{t('label')}</SectionLabel>

            <h1
              id="hero-title"
              className="mt-4 font-display text-[clamp(2.5rem,3.85vw,6rem)] leading-[0.98] font-bold tracking-[-0.03em] text-text-primary sm:mt-5"
            >
              <span className="block">{t('titleLine1')}</span>{' '}
              <span className="block">{t('titleLine2')}</span>{' '}
              <span className="block text-primary">{t('titleLine3')}</span>
            </h1>

            <p className="mt-5 max-w-[clamp(20rem,30vw,36rem)] text-[clamp(1rem,1.05vw,1.25rem)] leading-relaxed text-[color:var(--color-on-media-muted)] sm:mt-6">
              {t('description')}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 sm:mt-9">
              <a href={`/${locale}#games`} className="btn btn-primary">
                <Play aria-hidden className="size-4 fill-current" />
                {t('primaryCta')}
              </a>
              <a href={`/${locale}#studio`} className="btn btn-secondary">
                {t('secondaryCta')}
              </a>
            </div>
          </div>
        </div>
      </Container>

      {/*
        Artwork stage — one image layer + readability gradients.
        The image is the LCP element: `priority` (preloaded, never lazy-loaded), and it
        is rendered exactly once. The wrapper is aria-hidden because the image is
        decorative (alt=""); the same information is conveyed by the real HTML copy.
      */}
      <div aria-hidden className="hero-stage">
        <div className="hero-art-frame">
          <Image
            src={hero.src}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) and (min-aspect-ratio: 5/4) 68vw, 100vw"
            className="hero-art"
          />
        </div>
        <div className="hero-scrim" />
      </div>
    </section>
  );
}
