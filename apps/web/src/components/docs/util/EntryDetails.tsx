import { cn } from '@repo/ui/lib/utils';
import type { ReactNode } from 'react';

export default function EntryDetails({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(className, 'space-y-3 text-sm')}>{children}</div>;
}
