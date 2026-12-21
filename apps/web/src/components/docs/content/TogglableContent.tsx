'use client';

import { useState, type ReactNode } from 'react';
import ToggleChevron from '@repo/ui/util/ToggleChevron';
import { cn } from '@repo/ui/lib/utils';

export default function TogglableContent({
  title,
  className,
  children
}: {
  title: string;
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn(className, 'w-full rounded-sm border border-tertiary')}>
      <button
        className="inline-flex w-full items-center justify-between bg-secondary p-2"
        onClick={() => setOpen(!open)}
      >
        <span className="font-medium">{title}</span>

        <ToggleChevron active={open} />
      </button>

      {open && <div className="rounded-sm bg-primary-alt p-4">{children}</div>}
    </div>
  );
}
