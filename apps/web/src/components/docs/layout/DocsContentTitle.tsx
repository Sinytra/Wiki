import { cn } from '@repo/ui/lib/utils';
import CommunityDocsBadge from '@/components/docs/CommunityDocsBadge';
import DocsEntryTabs from '@/components/docs/tabs/DocsEntryTabs';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ProjectData } from '@sinytra/wiki-api-types';
import LocalBadge from '@repo/ui/components/badge/LocalBadge';
import type { ReactNode } from 'react';

interface Props {
  project?: ProjectData;
  showHistory?: boolean;
  children?: ReactNode;
  titleClassName?: string;
  className?: string;
}

export default function DocsContentTitle({ project, children, titleClassName, showHistory, className }: Props) {
  return (
    <div className={cn('mb-4 border-b border-secondary pb-2', className)}>
      <div className="flex flex-row flex-wrap justify-between gap-2 md:flex-nowrap md:items-center">
        <h1
          className={cn(
            `docsContentTitle text-3xl font-medium text-ellipsis text-primary md:overflow-hidden md:whitespace-nowrap`,
            titleClassName
          )}
        >
          {children}
        </h1>
        <div className={cn('not-prose ml-auto flex shrink-0 flex-row items-center justify-between gap-3 md:ml-0')}>
          {project?.local && <LocalBadge />}
          {project?.is_community && <CommunityDocsBadge />}
          {showHistory && (
            <ClientLocaleProvider keys={['DocsEntryTabs']}>
              <NuqsAdapter>
                <DocsEntryTabs />
              </NuqsAdapter>
            </ClientLocaleProvider>
          )}
        </div>
      </div>
    </div>
  );
}
