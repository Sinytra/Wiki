import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { getRequestConfig } from 'next-intl/server';
import locales, { DEFAULT_LOCALE_INTERNAL } from '@repo/shared/locales';
import defaultMessages from '../../messages/en_US.json';

const messagesByLocale = new Map<string, Record<string, unknown>>();

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeMessages(base: Record<string, unknown>, override: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base };

  for (const [key, value] of Object.entries(override)) {
    const baseValue = base[key];
    result[key] = isPlainObject(baseValue) && isPlainObject(value) ? mergeMessages(baseValue, value) : value;
  }

  return result;
}

async function loadMessages(file: string, internalCode: string): Promise<Record<string, unknown>> {
  const cached = messagesByLocale.get(internalCode);
  if (cached) {
    return cached;
  }

  let messages: Record<string, unknown>;
  if (internalCode === DEFAULT_LOCALE_INTERNAL) {
    messages = defaultMessages as Record<string, unknown>;
  } else {
    const localeMessages = (await import(`../../messages/${file}.json`)).default as Record<string, unknown>;
    messages = mergeMessages(defaultMessages as Record<string, unknown>, localeMessages);
  }

  messagesByLocale.set(internalCode, messages);
  return messages;
}

export default getRequestConfig(async ({ locale }) => {
  let internalCode = locale;

  if (!internalCode) {
    const paramValue = await rootParams.locale();
    if (!paramValue) {
      internalCode = DEFAULT_LOCALE_INTERNAL;
    } else {
      const urlLocale = locales.getForUrlParam(paramValue);
      if (!urlLocale) {
        notFound();
      }
      internalCode = urlLocale.internal;
    }
  }

  const lang = locales.getForInternalCode(internalCode);
  if (!lang) {
    console.error('Locale not found:', internalCode);
    notFound();
  }

  const messages = await loadMessages(lang.file, internalCode);

  return {
    locale: internalCode,
    messages: messages as typeof defaultMessages
  };
});
