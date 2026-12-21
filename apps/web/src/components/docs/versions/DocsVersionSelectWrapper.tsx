'use client';

import { useRouter } from '@bprogress/next';
import { Select } from '@repo/ui/components/select';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export default function DocsVersionSelectWrapper({
  value,
  defaultValue,
  children
}: {
  value?: string;
  defaultValue?: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const changeVersion = (id: string) => {
    const parts = pathname.split('/');
    parts[4] = id;
    router.replace('/' + parts.filter((s) => s.length > 0).join('/'));
  };

  return (
    <Select value={value} defaultValue={defaultValue} onValueChange={changeVersion}>
      {children}
    </Select>
  );
}
