'use client';

import { ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useRouter } from '@repo/shared/navigation';
import { FormActionResult } from '../index';
import ActionDialog from './ActionDialog';

export interface GenericDeleteModalProps {
  trigger: ReactNode;
  localeNamespace: string;
  formAction: () => Promise<FormActionResult>;
  redirectTo?: string;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export default function GenericDeleteModal({
  trigger,
  localeNamespace,
  formAction,
  redirectTo,
  onOpenChange,
  children
}: GenericDeleteModalProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations(localeNamespace as never) as unknown as ReturnType<typeof useTranslations>;
  const u = useTranslations('GenericForm');

  function changeOpen(nextOpen: boolean) {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  return (
    <ActionDialog
      open={open}
      onOpenChange={changeOpen}
      trigger={trigger}
      title={t('title')}
      description={t('desc')}
      cancelLabel={u('cancel')}
      submitLabel={t('submit')}
      submitVariant="destructiveSecondary"
      action={formAction}
      onSuccess={() => {
        changeOpen(false);
        toast.success(t('success'));

        if (redirectTo) {
          router.push({ pathname: redirectTo });
        } else {
          router.refresh();
        }
      }}
    >
      {children}
    </ActionDialog>
  );
}
