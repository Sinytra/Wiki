'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@repo/ui/lib/utils';
import { FormRootError as RootFormError } from '../index';

export interface FormRootErrorProps {
  error: RootFormError | null | undefined;
  detailsLabel?: string;
  className?: string;
}

export default function FormRootError({ error, detailsLabel, className }: FormRootErrorProps) {
  const t = useTranslations('FormActions');

  if (!error?.message) {
    return null;
  }

  return (
    <div className={cn('flex w-full flex-col items-start gap-2', className)}>
      <p className="text-destructive text-sm">{error.message}</p>
      {error.details && (
        <details className="slim-scrollbar text-destructive max-h-20 w-fit overflow-y-auto text-sm">
          <summary className="mb-2">{detailsLabel ?? t('details')}</summary>
          <code className="text-xs">{error.details}</code>
        </details>
      )}
    </div>
  );
}
