'use client';

import { Button } from '@repo/ui/components/button';
import { Loader2Icon, TrashIcon } from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';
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
import { FormRootError, useAction } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  action: () => Promise<FormActionResult>;
}

export default function DeleteAccountForm({ action }: Properties) {
  const [open, setOpen] = useState(false);
  const t = useTranslations('UserSettings.account');
  const { execute, pending, error } = useAction(action, {
    onSuccess: () => setOpen(false)
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <TrashIcon className="mr-2 h-4 w-4" />
          <span>{t('delete.button')}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('delete_modal.title')}</DialogTitle>
          <DialogDescription>{t('delete_modal.desc')}</DialogDescription>
        </DialogHeader>

        <FormRootError error={error} />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {t('delete_modal.cancel')}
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
            {t('delete_modal.button')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
