import { getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import DevProjectPageTitle from '@/components/dashboard/dev/project/DevProjectPageTitle';
import { AlertCircleIcon, ShieldCheckIcon, TriangleAlertIcon, type LucideIcon } from 'lucide-react';
import DevProjectSectionTitle from '@/components/dashboard/dev/project/DevProjectSectionTitle';
import { cn } from '@repo/ui/lib/utils';
import ProjectIssuesList from '@/components/dashboard/dev/project/ProjectIssuesList';
import { handleApiCall } from '@/lib/apiCall';
import { devProjectApi } from '@repo/service/server';
import { ProjectIssueInfo, ProjectIssueLevel } from '@sinytra/wiki-api-types';
import { projectIssueLevelStyles } from '@/lib/project/projectStatus';

type ProjectIssueStats = { [key in ProjectIssueLevel]?: number };
import issuesApi from '@repo/shared/api/issuesApi';

function ProjectIssuesStatWidget({
  className,
  count,
  title,
  icon: Icon
}: {
  title: string;
  count: number;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex w-36 flex-row items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5',
        count > 0 ? className : 'border-tertiary bg-primary-alt text-secondary'
      )}
    >
      <div className="flex flex-row items-center gap-2">
        <Icon className="size-4" />
        <span className="text-sm">{title}</span>
      </div>
      <span className="text-sm">{count}</span>
    </div>
  );
}

// TODO LOCALE
function ProjectIssuesHealthWidget({ stats }: { stats: ProjectIssueStats }) {
  const level: ProjectIssueLevel | null =
    (stats.error ?? 0) > 0 ? 'error' : (stats.warning ?? 0) > 0 ? 'warning' : null;
  const style = level
    ? {
        ...projectIssueLevelStyles[level],
        text: level === 'error' ? 'Project has errors' : 'Project has warnings',
        iconClass: ''
      }
    : {
        text: 'No issues found',
        bg: 'border-secondary bg-primary-alt',
        icon: ShieldCheckIcon,
        iconClass: 'text-success'
      };
  const Icon = style.icon;
  const textColor = level ? projectIssueLevelStyles[level].text : 'text-secondary';

  return (
    <div className={cn(textColor, style.bg, 'flex flex-row items-center gap-2 rounded-sm border px-2.5 py-1.5')}>
      <div className={style.iconClass}>
        <Icon className="size-4" />
      </div>
      <span className="text-sm">{style.text}</span>
    </div>
  );
}

function ProjectIssuesSummary({ stats }: { stats: ProjectIssueStats }) {
  return (
    <div className="flex w-full flex-row gap-4">
      <div className="mr-auto">
        <ProjectIssuesHealthWidget stats={stats} />
      </div>

      <ProjectIssuesStatWidget
        title="Warnings"
        className="border-warning/80 bg-warning-soft/50 text-warning"
        count={stats.warning || 0}
        icon={TriangleAlertIcon}
      />
      <ProjectIssuesStatWidget
        title="Errors"
        className="border-destructive bg-destructive-soft/50 text-destructive"
        count={stats.error || 0}
        icon={AlertCircleIcon}
      />
    </div>
  );
}

function ProjectIssuesSection({ issues }: { issues: ProjectIssueInfo[] }) {
  const t = useTranslations('DevProjectHealthPage.errors');

  return (
    <div className="flex h-full w-full flex-col gap-3 rounded-sm">
      {issues.length > 0 ? (
        <ProjectIssuesList issues={issues} />
      ) : (
        <div
          className={`flex w-full flex-col items-center gap-3 rounded-sm border border-tertiary bg-primary-alt py-8 text-secondary`}
        >
          <ShieldCheckIcon className="size-8" />
          <span>{t('empty')}</span>
        </div>
      )}
    </div>
  );
}

export default async function DevProjectHealthPage(props: { params: Promise<{ locale: string; project: string }> }) {
  const params = await props.params;
  const t = await getTranslations('DevProjectHealthPage');
  const project = handleApiCall(await devProjectApi.getProject(params.project));
  const issues = handleApiCall(await issuesApi.getProjectIssues(params.project));

  return (
    <div className="flex h-full flex-col gap-y-4 pt-1">
      <DevProjectPageTitle title={t('title')} desc={t('desc')} />

      <DevProjectSectionTitle title={t('errors.title')} desc={t('errors.desc')} />

      <ProjectIssuesSummary stats={project.issue_stats || ({} as ProjectIssueStats)} />

      {/* TODO LOCALE */}
      <div className="mt-4 flex h-full flex-col gap-y-4">
        <DevProjectSectionTitle
          title="Issue details"
          desc="Below you can find a list of all ongoing project issues. To resolve them, make appropriate changes to your project and then create a new deployment to apply the fixes."
        />

        <ProjectIssuesSection issues={issues} />
      </div>
    </div>
  );
}
