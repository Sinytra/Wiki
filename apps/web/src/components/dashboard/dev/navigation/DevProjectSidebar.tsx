'use client';

import * as React from 'react';
import { useContext } from 'react';
import {
  ActivityIcon,
  ArrowLeftIcon,
  BoxIcon,
  ChevronDown,
  GitBranchIcon,
  HardDriveIcon,
  LayoutGridIcon,
  PencilRulerIcon,
  SettingsIcon,
  TagsIcon,
  UsersIcon
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub
} from '@repo/ui/components/sidebar';
import { useTranslations } from 'next-intl';
import DevSidebarMenuItem from '@/components/dashboard/dev/navigation/DevSidebarMenuItem';
import { PlatformProject } from '@repo/shared/platforms';
import { DevProjectSidebarContext } from '@/components/dashboard/dev/navigation/DevProjectSidebarContextProvider';
import { DevProjectData, ProjectIssueLevel } from '@sinytra/wiki-api-types';
import ImageWithFallback from '@/components/util/ImageWithFallback';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@repo/ui/components/collapsible';
import DevSidebarMenuSubItem from '@/components/dashboard/dev/navigation/DevSidebarMenuSubItem';
import navigation from '@/lib/discovery/navigation';
import { getProjectIssueLevel, projectIssueLevelStyles } from '@/lib/project/projectStatus';
import { cn } from '@repo/ui/lib/utils';

interface Props extends React.ComponentProps<typeof Sidebar> {
  project: DevProjectData;
  platformProject: PlatformProject;
}

function SidebarProjectHeader({
  project,
  platformProject
}: {
  project: DevProjectData;
  platformProject: PlatformProject;
}) {
  const t = useTranslations('DevProjectSidebar');

  return (
    <div className="space-y-3 p-1">
      <LocaleNavLink
        href="/dev"
        className="flex flex-row items-center gap-2 pb-1 text-sm text-secondary underline-offset-4 hover:underline"
      >
        <ArrowLeftIcon className="size-4" />
        <span>{t('back')}</span>
      </LocaleNavLink>
      <h3 className="text-sm text-primary-alt/70">{t('title')}</h3>
      <div className="flex flex-row items-center gap-2">
        <ImageWithFallback width={32} height={32} src={platformProject.icon_url} alt="icon" className="rounded-sm" />
        <span className="text-sm font-medium text-wrap text-primary">{project.name}</span>
      </div>
    </div>
  );
}

function SidebarIssueIcon({ level }: { level: ProjectIssueLevel }) {
  const { icon: Icon, text } = projectIssueLevelStyles[level];

  return <Icon className={cn('ml-auto size-4', text)} />;
}

export default function DevProjectSidebar({ project, platformProject, ...props }: Props) {
  const t = useTranslations('DevProjectSidebar');

  const baseUrl = navigation.getDevProjectPath(project.id);
  const { connected } = useContext(DevProjectSidebarContext)!;
  const disableContents = !project.has_active_deployment;
  const issueLevel = getProjectIssueLevel(project.issue_stats);

  return (
    <Sidebar
      variant="floating"
      className="sticky top-[calc(var(--nav-height))] -ml-[0.7rem] h-[94vh]"
      collapsible="offcanvas"
      {...props}
    >
      <SidebarHeader>
        <SidebarProjectHeader project={project} platformProject={platformProject} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>{t('groups.project')}</SidebarGroupLabel>
          <SidebarMenu>
            <DevSidebarMenuItem url={baseUrl} icon={PencilRulerIcon} title={t('nav.home')} />
            <DevSidebarMenuItem
              url={`${baseUrl}/deployments`}
              icon={HardDriveIcon}
              title={t('nav.deployments')}
              matcher={RegExp(`^${baseUrl}/deployments(/.*)?$`)}
              live={connected}
              extra={project.has_failing_deployment && <SidebarIssueIcon level="error" />}
            />
            <DevSidebarMenuItem
              url={`${baseUrl}/health`}
              icon={ActivityIcon}
              title={t('nav.health')}
              extra={issueLevel && <SidebarIssueIcon level={issueLevel} />}
            />
            <DevSidebarMenuItem url={`${baseUrl}/members`} icon={UsersIcon} title={t('nav.members')} />

            <Collapsible className="group/collapsible">
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton>
                    <SettingsIcon />
                    {t('settings.group')}
                    <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <DevSidebarMenuSubItem url={`${baseUrl}/settings/general`} title={t('settings.general')} />
                    <DevSidebarMenuSubItem url={`${baseUrl}/settings/source`} title={t('settings.source')} />
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>{t('groups.content')}</SidebarGroupLabel>
          <SidebarMenu>
            <DevSidebarMenuItem
              url={`${baseUrl}/versions`}
              icon={GitBranchIcon}
              title={t('nav.versions')}
              disabled={disableContents}
            />
            <DevSidebarMenuItem
              url={`${baseUrl}/content/items`}
              icon={BoxIcon}
              title={t('nav.content')}
              disabled={disableContents}
            />
            <DevSidebarMenuItem
              url={`${baseUrl}/content/tags`}
              icon={TagsIcon}
              title={t('nav.tags')}
              disabled={disableContents}
              matcher={RegExp(`^${baseUrl}/content/tags(/.*)?$`)}
            />
            <DevSidebarMenuItem
              url={`${baseUrl}/content/recipes`}
              icon={LayoutGridIcon}
              title={t('nav.recipes')}
              disabled={disableContents}
            />
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
