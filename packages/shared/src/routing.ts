import { defineRouting } from 'next-intl/routing';
import locales, { DEFAULT_LOCALE_INTERNAL } from './locales';

export const routing = defineRouting({
  locales: locales.getInternalCodes(),
  defaultLocale: DEFAULT_LOCALE_INTERNAL,
  localePrefix: {
    mode: 'always',
    prefixes: locales.getPathPrefixes()
  }
});
