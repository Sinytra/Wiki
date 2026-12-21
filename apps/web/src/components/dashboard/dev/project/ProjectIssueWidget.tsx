'use client';

import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';
import { useState } from 'react';
import LocalDateTime from '@repo/ui/util/LocalDateTime';
import { ProjectIssueInfo } from '@sinytra/wiki-api-types';
import { projectIssueLevelStyles } from '@/lib/project/projectStatus';

export default function ProjectIssueWidget({ issue }: { issue: ProjectIssueInfo }) {
  const t = useTranslations('ProjectIssueType');
  const u = useTranslations('ProjectError');
  const v = useTranslations('ProjectIssueWidget');
  const [expanded, setExpanded] = useState(false);
  const activeLevel = projectIssueLevelStyles[issue.level];
  const Icon = activeLevel.icon;

  return (
    <div
      onClick={() => !expanded && setExpanded(true)}
      className={cn(
        'group flex w-full flex-col rounded-sm border border-tertiary bg-primary-alt',
        activeLevel.bg,
        !expanded && 'cursor-pointer',
        !expanded && activeLevel.bgHover
      )}
      data-state={expanded ? 'open' : 'closed'}
    >
      <div
        onClick={() => expanded && setExpanded(false)}
        className={cn(
          'flex w-full flex-row justify-between p-2',
          expanded && 'cursor-pointer',
          expanded && activeLevel.bgHover
        )}
      >
        <span className={cn('flex flex-row items-center gap-2 text-sm', activeLevel.text)}>
          <Icon className="size-4" />
          <span className="font-medium">{t(issue.type)}</span>
        </span>

        <ChevronDown
          className={`relative top-[1px] ml-1 size-4 text-secondary transition-transform duration-200 group-data-[state=open]:rotate-180`}
          aria-hidden="true"
        />
      </div>

      <div className="max-h-0 overflow-hidden transition-all group-data-[state=open]:max-h-96">
        <div className="flex flex-col gap-2 p-2 pt-1">
          <span className={cn('text-sm', activeLevel.text)}>{u(issue.subject)}</span>

          <pre className="my-2 text-xsm text-wrap text-secondary-alt">{issue.details}</pre>

          <div className="space-y-1">
            {issue.file && (
              <p className="text-sm text-secondary">
                {v.rich('file', {
                  file: () => <span className="font-mono text-sm text-secondary-alt">{issue.file}</span>
                })}
              </p>
            )}

            {issue.version_name && (
              <p className="text-sm text-secondary">
                {v.rich('version', {
                  version: () => <span className="font-mono text-xsm text-secondary-alt">{issue.version_name}</span>
                })}
              </p>
            )}

            <p className="text-sm text-secondary">
              {v.rich('date', {
                date: () => (
                  <LocalDateTime
                    className="text-sm text-secondary-alt"
                    form="yyyy-MM-dd HH:mm"
                    dateTime={new Date(issue.created_at)}
                  />
                )
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
