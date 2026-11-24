'use client';

import { ReactNode } from 'react';
import DocsTOCSidebarBase from '@/components/docs/side/DocsTOCSidebarBase';
import { FileHeading } from '@repo/markdown';

interface ContentRightSidebarProps {
  headings: FileHeading[];
  footer?: ReactNode;
}

export default function DocsContentTOCSidebar({ headings, footer }: ContentRightSidebarProps) {
  return (
    <DocsTOCSidebarBase
      headings={headings}
      type="left"
      className="hidden wide-layout:block wide-layout:w-80"
      solid
      footer={footer}
    />
  );
}
