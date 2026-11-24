'use client';

import { ReactNode } from 'react';
import DocsTOCSidebarBase from '@/components/docs/side/DocsTOCSidebarBase';
import { FileHeading } from '@repo/markdown';

interface ContentRightSidebarProps {
  headings: FileHeading[];
  footer?: ReactNode;
}

export default function DocsGuideNonContentRightSidebarClient({ headings, footer }: ContentRightSidebarProps) {
  return <DocsTOCSidebarBase type="right" headings={headings} footer={footer} />;
}
