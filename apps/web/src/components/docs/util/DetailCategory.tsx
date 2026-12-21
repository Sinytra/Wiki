import { cn } from '@repo/ui/lib/utils';
import type { ComponentType, ReactNode } from 'react';

export default function DetailCategory({
  icon: Icon,
  className,
  innerClass,
  children
}: {
  icon: ComponentType<{ className?: string }>;
  className?: string;
  innerClass?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn('flex items-center space-x-2 text-secondary', className)}>
      <Icon className="h-4 w-4" />
      <div className={innerClass}>{children}</div>
    </div>
  );
}
