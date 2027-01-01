import { Compass, Target } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/Container';
import { SectionLabel } from '@/components/ui/SectionLabel';

/** Vision & mission — all copy lives in the localization files. */
export async function StudioManifesto() {
  const t = await getTranslations('manifesto');

  return (
    <section
      id="studio"
      aria-labelledby="manifesto-heading"
      className="reveal relative overflow-hidden border-t border-border/70 bg-background-alt py-[var(--section-space)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 -right-40 size-[30rem] -translate-y-1/2 rounded-full bg-primary/10 blur-[130px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <Container className="relative">
        <SectionLabel>{t('kicker')}</SectionLabel>
        <h2
          id="manifesto-heading"
          className="mt-5 font-display text-[clamp(2rem,3.5vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.025em] text-text-primary"
        >
          {t('title')}
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-0">
          <div className="border-l-2 border-primary pl-6 sm:pl-8 lg:pr-14">
            <h3 className="flex items-center gap-3 font-display text-sm font-semibold tracking-[0.22em] text-text-secondary uppercase">
              <Target aria-hidden strokeWidth={1.7} className="size-5 text-primary" />
              {t('visionLabel')}
            </h3>
            <p className="mt-5 max-w-xl font-display text-[clamp(1.375rem,2.1vw,1.875rem)] leading-snug font-medium tracking-[-0.01em] text-text-primary">
              {t('vision')}
            </p>
          </div>

          <div className="border-l-2 border-border pl-6 sm:pl-8 lg:pr-10">
            <h3 className="flex items-center gap-3 font-display text-sm font-semibold tracking-[0.22em] text-text-secondary uppercase">
              <Compass aria-hidden strokeWidth={1.7} className="size-5 text-primary" />
              {t('missionLabel')}
            </h3>
            <p className="mt-5 max-w-xl font-display text-[clamp(1.375rem,2.1vw,1.875rem)] leading-snug font-medium tracking-[-0.01em] text-text-primary">
              {t('mission')}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
