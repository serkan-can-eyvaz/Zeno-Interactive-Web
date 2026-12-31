import { siteConfig } from '@/config/site.config';

export const seoConfig = {
  /** Title template for future sub-pages: "%s | Zeno Interactive". */
  titleTemplate: `%s | ${siteConfig.name}`,
  twitterCard: 'summary_large_image' as const,
  ogType: 'website' as const,
  organization: {
    name: siteConfig.name,
    /** schema.org type — a video game studio is an Organization (no more specific public type). */
    type: 'Organization' as const,
    logoPath: siteConfig.images.logo.src,
  },
} as const;
