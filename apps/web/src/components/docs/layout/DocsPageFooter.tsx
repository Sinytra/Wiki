import * as React from 'react';
import ReportPageButton from '@/components/docs/layout/ReportPageButton';
import EditPageButton from '@/components/docs/layout/EditPageButton';
import { cn } from '@repo/ui/lib/utils';
import { ReportType } from '@sinytra/wiki-api-types';

export interface DocsPageActionsProps {
  project: string;
  type: ReportType;
  path?: string[];
  editUrl?: string | null;
  local?: boolean;
  preview: boolean;
  full?: boolean;
  className?: string;
}

export function DocsPageActions({
  project,
  type,
  path,
  editUrl,
  local,
  preview,
  full,
  className
}: DocsPageActionsProps) {
  return (
    <div className={cn('flex w-full flex-row flex-wrap items-center justify-between gap-2', className)}>
      <ReportPageButton type={type} local={local} project={project} path={path} preview={preview} full={full} />
      <EditPageButton editUrl={editUrl} />
    </div>
  );
}

interface FooterProps {
  slug: string;
  path?: string[];
  editUrl?: string | null;
  local?: boolean;
  preview: boolean;
}

export default function DocsPageFooter({ slug, path, editUrl, local, preview }: FooterProps) {
  return (
    <footer className="relative flex w-full shrink-0 flex-col-reverse justify-between gap-y-3 border-t border-border bg-primary px-1 py-3 text-sm text-secondary sm:h-16 sm:flex-row sm:items-center sm:justify-center sm:gap-y-0 sm:px-4">
      <DocsPageActions
        className="sm:max-w-5xl"
        type="docs"
        project={slug}
        path={path}
        editUrl={editUrl}
        local={local}
        preview={preview}
      />
    </footer>
  );
}
