'use client';

import { Button } from '@repo/ui/components/button';
import { TrashIcon } from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ActionDialog } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  action: () => Promise<FormActionResult>;
}

export default function DeleteAccountForm({ action }: Properties) {
  const [open, setOpen] = useState(false);
  const t = useTranslations('UserSettings.account');

  return (
    <ActionDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="destructive" size="sm">
          <TrashIcon className="mr-2 h-4 w-4" />
          <span>{t('delete.button')}</span>
        </Button>
      }
      title={t('delete_modal.title')}
      description={t('delete_modal.desc')}
      cancelLabel={t('delete_modal.cancel')}
      submitLabel={t('delete_modal.button')}
      submitVariant="destructiveSecondary"
      action={action}
      onSuccess={() => setOpen(false)}
    />
  );
}
