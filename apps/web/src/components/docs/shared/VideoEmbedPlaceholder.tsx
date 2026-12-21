'use client';

import { TvMinimalPlayIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { ReactNode, useState } from 'react';
import { useTranslations } from 'next-intl';
import { hasConsent, showConsentPreferences, useConsent, YOUTUBE_CONSENT_ID } from '@/lib/consent';

export default function VideoEmbedPlaceholder({ id, children }: { id: string; children: ReactNode }) {
  const t = useTranslations('VideoEmbedPlaceholder');
  const consent = useConsent();
  const [loadOnce, setLoadOnce] = useState(false);
  if (loadOnce || hasConsent(consent, YOUTUBE_CONSENT_ID)) {
    return children;
  }
  const videoId = id && id.includes('?') ? id.split('?')[0] : id;

  function acceptService() {
    if (consent.cmpLoaded && YOUTUBE_CONSENT_ID) {
      showConsentPreferences();
    } else {
      setLoadOnce(true);
    }
  }

  const thumbnailSrc = `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;

  return (
    <div className={cn('video-embed relative flex rounded-sm border border-tertiary bg-primary-alt text-center')}>
      <img src={thumbnailSrc} alt="thumbnail" width={560} loading="lazy" decoding="async" />

      <div className={'absolute-center flex h-full w-full flex-col items-center justify-center gap-5 bg-primary/80'}>
        <TvMinimalPlayIcon className="size-12 text-secondary-alt" strokeWidth={1.5} />
        <div className="text-xl">
          <div className="flex flex-col gap-1">
            <span>{t('title')}</span>
            <span className="text-sm text-secondary">{t('description')}</span>
          </div>
        </div>
        <div className="mt-2 flex flex-row flex-wrap justify-center gap-3">
          <Button onClick={() => acceptService()}>{t('accept')}</Button>
          {videoId && (
            <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer">
              <Button variant="outline">{t('watch')}</Button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
