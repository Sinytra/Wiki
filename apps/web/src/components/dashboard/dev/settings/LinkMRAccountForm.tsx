'use client';

import ModrinthIcon from '@repo/ui/icons/ModrinthIcon';
import { useTranslations } from 'next-intl';
import { ActionButton } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

export default function LinkMRAccountForm({ callback }: { callback: () => Promise<FormActionResult> }) {
  const t = useTranslations('UserSettings.connections.modrinth');

  return (
    <ActionButton
      action={callback}
      icon={ModrinthIcon}
      variant="secondary"
      size="sm"
      className="border border-brand-modrinth/70 bg-primary font-semibold text-brand-modrinth hover:text-brand-modrinth/90 data-[pending=true]:text-brand-modrinth/90"
    >
      {t('connect')}
    </ActionButton>
  );
}
