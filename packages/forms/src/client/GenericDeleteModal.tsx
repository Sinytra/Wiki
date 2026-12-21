'use client';

import { Button } from '@repo/ui/components/button';
import { Loader2Icon } from 'lucide-react';
import { toast } from 'sonner';
import * as React from 'react';
import { ReactNode, useState } from 'react';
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
import { FormActionResult } from '../index';
import { useAction } from './useAction';
import FormRootError from './FormRootError';

export interface GenericDeleteModalProps {
  trigger: ReactNode;
  localeNamespace: string;
  formAction: () => Promise<FormActionResult>;
  redirectTo?: string;
  onOpenChange?: (open: boolean) => void;
}

export default function GenericDeleteModal({
  trigger,
  localeNamespace,
  formAction,
  redirectTo,
  onOpenChange
}: GenericDeleteModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations(localeNamespace as never) as unknown as ReturnType<typeof useTranslations>;
  const u = useTranslations('GenericForm');

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  const { execute, pending, error } = useAction(formAction, {
    onSuccess: () => {
      changeOpen(false);
      toast.success(t('success'));

      if (redirectTo) {
        router.push({ pathname: redirectTo });
      } else {
        router.refresh();
      }
    }
  });

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="outline-hidden!">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('desc')}</DialogDescription>
        </DialogHeader>

        <FormRootError error={error} />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary" onClick={(event) => event.stopPropagation()}>
              {u('cancel')}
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
