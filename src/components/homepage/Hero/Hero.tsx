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
 * Homepage hero.
 * Composition mirrors the approved reference: copy on the left, the brand "Z" geometry
 * (built from the original mark file) layered over replaceable artwork on the right.
 * On small screens the artwork moves below the copy. All text and buttons are real HTML —
 * nothing is baked into an image.
 */
export async function Hero() {
  const t = await getTranslations('hero');
  const locale = await getLocale();
  const { hero } = siteConfig.images;

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-background pt-[var(--header-height)]"
    >
      {/* Ambient backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black_0%,transparent_78%)] opacity-40" />
        <div className="absolute -bottom-48 -left-32 size-[26rem] rounded-full bg-primary/10 blur-[110px]" />
        <div className="absolute -top-24 right-[8%] hidden size-[34rem] rounded-full bg-[#1d3a63]/40 blur-[130px] lg:block" />
      </div>

      <Container className="relative">
        <div className="relative z-10 flex flex-col justify-center py-12 sm:py-16 lg:min-h-[var(--hero-artwork-height)] lg:py-20">
          <div className="max-w-[36rem] xl:max-w-[39rem]">
            <SectionLabel className="hero-rise" style={rise(0)}>
              {t('label')}
            </SectionLabel>

            <h1
              id="hero-title"
              className="hero-rise mt-5 font-display text-[clamp(2.5rem,5.3vw,5rem)] leading-[1.03] font-bold tracking-[-0.03em] text-text-primary"
              style={rise(90)}
            >
              <span className="block">{t('titleLine1')}</span>{' '}
              <span className="block">{t('titleLine2')}</span>{' '}
              <span className="block text-primary">{t('titleLine3')}</span>
            </h1>

            <p
              className="hero-rise mt-6 max-w-[31rem] text-base leading-relaxed text-[#c6c9d1] sm:text-lg"
              style={rise(180)}
            >
              {t('description')}
            </p>

            <div className="hero-rise mt-9 flex flex-wrap items-center gap-4" style={rise(270)}>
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
        Artwork layer — one image, two layouts:
        - mobile/tablet: static block below the copy, full-bleed, faded at the bottom
        - desktop (lg+): pinned to the right viewport edge behind the copy, faded on the left
      */}
      <div
        aria-hidden
        className="hero-artwork-in pointer-events-none relative h-[clamp(250px,68vw,400px)] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]"
      >
        <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] lg:inset-y-0 lg:left-auto lg:w-[78%] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_30%)]">
          <Image
            src={hero.src}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover object-[66%_40%] lg:object-[68%_42%]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/35 to-transparent lg:via-background/45" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background to-transparent lg:h-1/3" />
        <div className="absolute inset-x-0 top-0 hidden h-24 bg-gradient-to-b from-background/70 to-transparent lg:block" />

        {/* Brand "Z" geometry — rendered from the original mark file, never redrawn. */}
        <div className="absolute top-1/2 left-[7%] aspect-[502/438] h-[74%] -translate-y-1/2 lg:left-[11%] lg:h-[58%] xl:left-[4%] xl:h-[62%]">
          <div className="hero-mark absolute inset-0" />
          <div className="hero-mark-sweep absolute inset-0" />
        </div>
      </div>
    </section>
  );
}
