import * as React from 'react';
import { cn } from '@repo/ui/lib/utils';
import { useTranslations } from 'next-intl';
import type { ComponentType, ReactNode } from 'react';

export default function IconModalSection({
  name,
  tKey,
  icon: Icon,
  className,
  values
}: {
  name: Parameters<typeof useTranslations>[0];
  tKey: string;
  icon: ComponentType<{ className?: string }>;
  className: string;
  values?: Record<string, string | number | Date | ((chunks: ReactNode) => ReactNode)>;
}) {
  const t = useTranslations(name) as unknown as {
    rich: (
      key: string,
      values?: Record<string, string | number | Date | ((chunks: ReactNode) => ReactNode)>
    ) => ReactNode;
  };
  const subs = {
    b: (chunks: ReactNode) => <span className="font-medium text-primary">{chunks}</span>,
    ...values
  };

  return (
    <p className={cn('flex flex-row items-start', className)}>
      <Icon className="mt-0.5 mr-2 inline-block h-4 w-4 shrink-0" />
      <span>{t.rich(tKey, subs)}</span>
    </p>
  );
}
