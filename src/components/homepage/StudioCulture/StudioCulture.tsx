import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { siteConfig } from '@/config/site.config';
import { studioCulturePillars } from '@/data/studio';
import { Container } from '@/components/ui/Container';
import { SectionLabel } from '@/components/ui/SectionLabel';

/** Studio culture: narrative copy, eight culture pillars and a replaceable visual. */
export async function StudioCulture() {
  const t = await getTranslations('culture');
  const visual = siteConfig.images.culture;

  return (
    <section
      id="culture"
      aria-labelledby="culture-heading"
      className="reveal relative border-t border-border/70 bg-background py-[var(--section-space)]"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)] lg:items-start lg:gap-16">
          <div>
            <SectionLabel>{t('kicker')}</SectionLabel>

            <h2
              id="culture-heading"
              className="mt-5 max-w-2xl font-display text-[clamp(2rem,3.5vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.025em] text-text-primary"
            >
              {t('title')}
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {t('description')}
            </p>

            <h3 className="mt-10 text-xs font-semibold tracking-[0.22em] text-text-primary uppercase">
              {t('pillarsHeading')}
            </h3>

            <ul className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {studioCulturePillars.map(({ key, icon: Icon }) => (
                <li key={key} className="flex gap-4 border-t border-border/70 pt-5">
                  <Icon
                    aria-hidden
                    strokeWidth={1.6}
                    className="mt-0.5 size-6 shrink-0 text-primary"
                  />
                  <div>
                    <h4 className="font-display text-base leading-snug font-semibold text-text-primary">
                      {t(`pillars.${key}.title`)}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {t(`pillars.${key}.description`)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Replaceable visual — path + alt text come from site config / messages. */}
          <div className="relative mx-auto w-full max-w-sm lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:max-w-none">
            <div
              data-surface="dark"
              className="relative aspect-[5/6] overflow-hidden border border-border/70 bg-surface"
            >
              <Image
                src={visual.src}
                alt={t(visual.altKey)}
                fill
                sizes="(min-width: 1024px) 520px, (min-width: 640px) 420px, 90vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
