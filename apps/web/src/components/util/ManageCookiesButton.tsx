'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { showConsentPreferences, useConsent } from '@/lib/consent';

export default function ManageCookiesButton() {
  const t = useTranslations('ManageCookiesButton');
  const consent = useConsent();
  if (!consent.required || !consent.cmpLoaded) {
    return null;
  }

  return (
    <button type="button" className="text-sm" onClick={showConsentPreferences}>
      {t('text')}
    </button>
  );
}
