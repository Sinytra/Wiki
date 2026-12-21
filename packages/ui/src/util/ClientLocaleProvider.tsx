import { NextIntlClientProvider, useMessages, type useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type MessageKey = Parameters<typeof useTranslations>[0];

function pickMessages(messages: Record<string, unknown>, keys: MessageKey[]) {
  const picked: Record<string, unknown> = {};

  for (const key of keys) {
    if (key != null && key in messages) {
      picked[key] = messages[key];
    }
  }

  return picked;
}

export default function ClientLocaleProvider({ keys = [], children }: { keys?: MessageKey[]; children: ReactNode }) {
  const messages = useMessages() as Record<string, unknown>;

  return <NextIntlClientProvider messages={pickMessages(messages, keys)}>{children}</NextIntlClientProvider>;
}
