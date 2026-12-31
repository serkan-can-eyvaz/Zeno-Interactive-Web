import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/Container';
import { studioPrinciples } from '@/data/studio';

/** Four studio principles — simple red line icons, four columns on desktop. */
export async function StudioPrinciples() {
  const t = await getTranslations('principles');

  return (
    <section
      id="studio"
      aria-labelledby="studio-heading"
      className="reveal relative border-t border-border/70 bg-[#090b0f] py-[var(--section-space)]"
    >
      <Container>
        <h2 id="studio-heading" className="section-label">
          {t('heading')}
        </h2>

        <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-x-0">
          {studioPrinciples.map(({ key, icon: Icon }) => (
            <li
              key={key}
              className="lg:border-l lg:border-border/80 lg:px-8 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
            >
              <div className="flex gap-5">
                <Icon
                  aria-hidden
                  strokeWidth={1.5}
                  className="mt-0.5 size-10 shrink-0 text-primary lg:size-11"
                />
                <div>
                  <h3 className="font-display text-xl leading-snug font-semibold tracking-tight text-text-primary">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2.5 max-w-xs text-[0.9375rem] leading-relaxed text-text-secondary">
                    {t(`items.${key}.description`)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
