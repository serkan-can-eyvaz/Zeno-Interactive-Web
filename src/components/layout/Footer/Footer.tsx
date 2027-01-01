import { Mail } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { navigationConfig, legalLinksConfig } from '@/config/navigation.config';
import { siteConfig } from '@/config/site.config';
import { socialConfig, type SocialId } from '@/config/social.config';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/ui/Logo';
import { SocialIcon } from '@/components/ui/SocialIcon';

const SOCIAL_LABELS: Record<SocialId, string> = {
  steam: 'Steam',
  youtube: 'YouTube',
  discord: 'Discord',
  instagram: 'Instagram',
  x: 'X',
};

/**
 * Site footer. Only verified data is rendered:
 * - social channels appear when their https URL is configured (never fabricated),
 * - the e-mail link appears once NEXT_PUBLIC_CONTACT_EMAIL is set,
 * - legal pages that do not exist yet are shown as passive labels instead of dead links.
 */
export async function Footer() {
  const locale = await getLocale();
  const t = await getTranslations();
  const year = new Date().getFullYear();

  return (
    // Dark brand surface in both themes (`--color-footer`: #07090C dark / #15181E light) with the
    // original white logo; it is a dark island so its links/social controls keep dark-surface tokens.
    <footer
      id="contact"
      data-surface="dark"
      className="relative border-t border-border bg-footer text-text-primary"
    >
      <Container className="grid gap-x-10 gap-y-12 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:py-16">
        {/* Brand */}
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo locale={locale} />
          <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-text-secondary">
            {t('footer.description')}
          </p>

          {socialConfig.length > 0 && (
            <div className="mt-7">
              <h2 className="text-xs font-semibold tracking-[0.2em] text-text-secondary uppercase">
                {t('footer.social')}
              </h2>
              <ul className="mt-4 flex flex-wrap items-center gap-3">
                {socialConfig.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={SOCIAL_LABELS[social.id]}
                      className="social-link"
                    >
                      <SocialIcon id={social.id} className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Explore */}
        <nav aria-labelledby="footer-explore-heading">
          <h2
            id="footer-explore-heading"
            className="text-xs font-semibold tracking-[0.2em] text-text-primary uppercase"
          >
            {t('footer.explore')}
          </h2>
          <ul className="mt-5 flex flex-col gap-3">
            {navigationConfig.map((item) => (
              <li key={item.id}>
                {item.enabled ? (
                  <a
                    href={
                      item.type === 'section'
                        ? `/${locale}${item.href}`
                        : `/${locale}${item.href === '/' ? '' : item.href}`
                    }
                    className="footer-link"
                  >
                    {t(`nav.items.${item.id}`)}
                  </a>
                ) : (
                  <span className="footer-link" aria-disabled="true">
                    {t(`nav.items.${item.id}`)}
                    <span className="text-xs text-text-secondary/70">
                      ({t('common.comingSoon')})
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Company / legal */}
        <nav aria-labelledby="footer-company-heading">
          <h2
            id="footer-company-heading"
            className="text-xs font-semibold tracking-[0.2em] text-text-primary uppercase"
          >
            {t('footer.company')}
          </h2>
          <ul className="mt-5 flex flex-col gap-3">
            {legalLinksConfig.map((item) => (
              <li key={item.id}>
                {item.enabled ? (
                  <a href={`/${locale}${item.href}`} className="footer-link">
                    {t(`footer.${item.id}`)}
                  </a>
                ) : (
                  <span className="footer-link" aria-disabled="true">
                    {t(`footer.${item.id}`)}
                    <span className="text-xs text-text-secondary/70">
                      ({t('common.comingSoon')})
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h2 className="text-xs font-semibold tracking-[0.2em] text-text-primary uppercase">
            {t('footer.contact')}
          </h2>
          {siteConfig.contactEmail ? (
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="footer-link mt-5 break-all"
              aria-label={`${t('footer.emailLabel')}: ${siteConfig.contactEmail}`}
            >
              <Mail aria-hidden className="size-4 shrink-0 text-primary" />
              {siteConfig.contactEmail}
            </a>
          ) : (
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-text-secondary/80">
              {t('footer.contactPending')}
            </p>
          )}
        </div>
      </Container>

      <div className="border-t border-border/80">
        <Container className="flex flex-col gap-2 py-6 text-[0.8125rem] text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.legalName}. {t('footer.rights')}
          </p>
          <p className="text-text-secondary/70">
            {t('metadata.siteName')} — {t('hero.label')}
          </p>
        </Container>
      </div>
    </footer>
  );
}
