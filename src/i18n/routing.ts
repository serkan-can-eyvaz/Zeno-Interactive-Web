import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // English is the default international language. Add future locales here + a messages/<locale>.json.
  locales: ['en', 'tr'],
  defaultLocale: 'en',
  localePrefix: 'always',
});
