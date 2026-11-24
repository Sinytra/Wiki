import { ReactNode } from 'react';
import DocsGuideNonContentRightSidebarClient from '@/components/docs/side/guide/DocsGuideNonContentRightSidebarClient';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { FileHeading } from '@repo/markdown';

interface ContentRightSidebarProps {
  headings: FileHeading[];
  footer?: ReactNode;
}

export default async function DocsGuideNonContentRightSidebar({ headings, footer }: ContentRightSidebarProps) {
  return (
    <ClientLocaleProvider keys={['DocsNonContentRightSidebar', 'DocsFloatingNav']}>
      <DocsGuideNonContentRightSidebarClient headings={headings} footer={footer} />
    </ClientLocaleProvider>
  );
}
