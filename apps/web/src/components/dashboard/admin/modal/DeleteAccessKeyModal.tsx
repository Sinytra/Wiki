'use client';

import { Button } from '@repo/ui/components/button';
import { Loader2Icon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';
import * as React from 'react';
import { startTransition, useState } from 'react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@repo/ui/components/dialog';
import { useTranslations } from 'next-intl';
import { useRouter } from '@repo/shared/navigation';
import { AccessKeyInfo } from '@sinytra/wiki-api-types';
import { FormRootError, useAction } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  accessKey: AccessKeyInfo;
  action: () => Promise<FormActionResult>;
}

export default function DeleteAccessKeyModal({ action, accessKey }: Properties) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations('DeleteAccessKeyModal');

  const { execute, pending, error } = useAction(action, {
    onSuccess: () => {
      setOpen(false);
      toast.success(t('success'));
      startTransition(() => router.refresh());
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="size-7 p-0 text-destructive" variant="ghost">
          <TrashIcon className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('desc')}</DialogDescription>
        </DialogHeader>

        <span className="text-sm text-secondary">
          {t.rich('body', {
            name: () => <span className="font-medium">{accessKey.name}</span>
          })}
        </span>

        <FormRootError error={error} />

        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="secondary"
              onClick={(event) => {
                event.stopPropagation();
                setOpen(false);
              }}
            >
              {t('cancel')}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant="destructiveSecondary"
            disabled={pending}
            onClick={(event) => {
              event.stopPropagation();
              execute();
            }}
          >
            {pending && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            {t('submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
