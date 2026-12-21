'use client';

import { Button } from '@repo/ui/components/button';
import { TrashIcon } from 'lucide-react';
import * as React from 'react';
import { useTranslations } from 'next-intl';
import { AccessKeyInfo } from '@sinytra/wiki-api-types';
import { GenericDeleteModal } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  accessKey: AccessKeyInfo;
  action: () => Promise<FormActionResult>;
}

export default function DeleteAccessKeyModal({ action, accessKey }: Properties) {
  const t = useTranslations('DeleteAccessKeyModal');

  return (
    <GenericDeleteModal
      trigger={
        <Button className="size-7 p-0 text-destructive" variant="ghost">
          <TrashIcon className="size-4" />
        </Button>
      }
      localeNamespace="DeleteAccessKeyModal"
      formAction={action}
    >
      <span className="text-sm text-secondary">
        {t.rich('body', {
          name: () => <span className="font-medium">{accessKey.name}</span>
        })}
      </span>
    </GenericDeleteModal>
  );
}
