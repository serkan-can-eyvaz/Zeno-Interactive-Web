import { routing } from './routing';

export type AppLocale = (typeof routing.locales)[number];

export const localeMeta: Record<
  AppLocale,
  { label: string; shortLabel: string; htmlLang: string; ogLocale: string }
> = {
  en: { label: 'English', shortLabel: 'EN', htmlLang: 'en', ogLocale: 'en_US' },
  tr: { label: 'Türkçe', shortLabel: 'TR', htmlLang: 'tr', ogLocale: 'tr_TR' },
};

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (routing.locales as readonly string[]).includes(value);
}
