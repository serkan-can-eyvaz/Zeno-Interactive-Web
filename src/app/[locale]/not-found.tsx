import { ArrowLeft } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { Container } from '@/components/ui/Container';
import { Link } from '@/i18n/navigation';

export default async function LocaleNotFound() {
  const t = await getTranslations('notFound');
  const locale = await getLocale();

  return (
    <section
      aria-labelledby="not-found-title"
      className="relative isolate flex min-h-[78vh] items-center overflow-hidden pt-[var(--header-height)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)] opacity-30" />
        <div className="absolute top-1/2 left-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <Container className="py-20 text-center">
        <p
          aria-hidden
          className="font-display text-[clamp(6rem,16vw,11rem)] leading-none font-bold tracking-[-0.04em] text-primary/90"
        >
          {t('code')}
        </p>
        <h1
          id="not-found-title"
          className="mt-4 font-display text-[clamp(1.875rem,3.6vw,3rem)] leading-tight font-bold tracking-[-0.02em] text-text-primary"
        >
          {t('title')}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-text-secondary">
          {t('description')}
        </p>
        <div className="mt-9 flex justify-center">
          <Link href="/" locale={locale} className="btn btn-primary">
            <ArrowLeft aria-hidden className="size-4" />
            {t('backHome')}
          </Link>
        </div>
      </Container>
    </section>
  );
}
