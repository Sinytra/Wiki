'use client';

import { useRouter } from '@repo/shared/navigation';
import { toast } from 'sonner';
import { ActionButton, useFormErrorTranslator } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import type { ReactNode } from 'react';

interface Props {
  formAction: () => Promise<FormActionResult>;
  successMsg: string;
  children: ReactNode;
}

export default function PublishProjectButton({ formAction, successMsg, children }: Props) {
  const router = useRouter();
  const translateError = useFormErrorTranslator();

  return (
    <ActionButton
      action={formAction}
      onSuccess={() => {
        router.refresh();
        toast.success(successMsg);
      }}
      onError={(result) => {
        if (!result.success) {
          toast.error(translateError(result.error ?? 'unknown', result.data));
        }
      }}
      size="sm"
      className="bg-primary/60"
    >
      {children}
    </ActionButton>
  );
}
