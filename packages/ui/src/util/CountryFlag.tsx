import { cn } from '@repo/ui/lib/utils';
import type { ComponentType } from 'react';

export default function CountryFlag({
  flag: Flag,
  className
}: {
  flag: ComponentType<{ width?: number | string; className?: string }>;
  className?: string;
}) {
  return <Flag width={24} className={cn('rounded-[3px]', className)} />;
}
