'use client';

import { PlatformProject } from '@repo/shared/platforms';
import { Button } from '@repo/ui/components/button';
import { BookMarkedIcon, BoxIcon, HomeIcon } from 'lucide-react';
import { LocaleLink, usePathname } from '@repo/shared/navigation';
import { cn } from '@repo/ui/lib/utils';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import DocsVersionSelector from '@/components/docs/versions/DocsVersionSelector';
import * as React from 'react';
import LanguageSelect from '@/components/navigation/LanguageSelect';
import MobileNav from '@/components/navigation/header/MobileNav';
import { ProjectData } from '@sinytra/wiki-api-types';
import ImageWithFallback from '@/components/util/ImageWithFallback';
import { projectPath } from '@/lib/discovery/navigation';

export type SubNavPlatformProject = Pick<PlatformProject, 'icon_url' | 'summary'>;

function SubPage({
  title,
  icon: Icon,
  path,
  disabled
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  disabled?: boolean;
}) {
  const pathName = usePathname();
  const params = useParams<{ slug: string; version: string }>();
  const parts = pathName.split('/');
  const active = (parts.length == 4 && path.length == 0) || (parts.length >= 5 && parts[4] == path);

  return (
    <LocaleLink
      href={`${projectPath(params)}${path ? `/${path}` : ''}`}
      className={cn('w-full sm:w-fit', disabled && 'pointer-events-none')}
    >
      <Button
        variant="ghost"
        size="sm"
        className={cn('h-8! w-full rounded-sm px-2! sm:h-7! sm:w-fit', active && `bg-secondary`)}
        disabled={disabled}
      >
        <Icon className="mr-auto h-4 w-4 sm:mr-2" />
        <span className="mr-auto text-sm sm:mr-0">{title}</span>
      </Button>
    </LocaleLink>
  );
}

function DocsSubNavProjectTitle({
  project,
  platformProject,
  mobile
}: {
  project: ProjectData;
  platformProject: SubNavPlatformProject;
  mobile?: boolean;
}) {
  return (
    <div className={cn('flex overflow-hidden', mobile ? 'flex-col items-center gap-2' : 'flex-row items-center gap-2')}>
      <ImageWithFallback
        src={platformProject.icon_url}
        alt="Logo"
        className={cn('rounded-sm', mobile ? 'mb-2 size-12' : 'h-6')}
        width={mobile ? 48 : 24}
        height={mobile ? 48 : 24}
      />
      <span className="overflow-hidden text-base font-medium text-ellipsis whitespace-nowrap text-primary">
        {project.name}
      </span>
      {mobile && <blockquote className="line-clamp-2 text-sm text-secondary">{platformProject.summary}</blockquote>}
    </div>
  );
}

function DocsSubNavBarLinks({ project, locale, version }: { project: ProjectData; locale: string; version: string }) {
  const t = useTranslations('DocsSubNavBar');
  const showVersions = project.versions && project.versions.length > 0;
  const showLocales = project.locales && project.locales.length > 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-2">
      <SubPage title={t('home')} icon={HomeIcon} path="" />
      <SubPage title={t('docs')} icon={BookMarkedIcon} path="docs" />
      {project.info.content_count > 0 && <SubPage title={t('content')} icon={BoxIcon} path="content" />}
      {/*<SubPage title="Recipes" icon={AnvilIcon} path="recipes" disabled/>*/}
      {/*<SubPage title="Developers" icon={HammerIcon} path="devs" disabled/>*/}

      {(showVersions || showLocales) && (
        <>
          <div className="verticalSeparator hidden! sm:inline-flex!" />
          <hr className="w-full border-tertiary sm:hidden" />
        </>
      )}

      {showVersions && <DocsVersionSelector version={version} versions={project.versions!} />}
      {showLocales && <LanguageSelect locale={locale} shownLocaleCodes={project.locales!} minimal />}
    </div>
  );
}

export default function DocsSubNavBar({
  project,
  platformProject,
  locale,
  version
}: {
  project: ProjectData;
  platformProject: SubNavPlatformProject;
  locale: string;
  version: string;
}) {
  return (
    <div className="border-t-tertiary-dim fixed left-0 z-40 w-full border-y border-tertiary bg-primary-alt">
      <div className="mx-auto flex justify-center">
        <div className="mx-4 flex w-full max-w-5xl flex-row items-center justify-between py-2 sm:py-1.5">
          <DocsSubNavProjectTitle project={project} platformProject={platformProject} />

          <div className="hidden sm:block">
            <DocsSubNavBarLinks project={project} locale={locale} version={version} />
          </div>

          <MobileNav
            menu="project-nav"
            className="pointer-events-auto! sm:hidden"
            screenClassName="top-nav-height-ext bg-primary-alt"
          >
            <div className="flex flex-col gap-8">
              <DocsSubNavProjectTitle mobile project={project} platformProject={platformProject} />

              <DocsSubNavBarLinks project={project} locale={locale} version={version} />
            </div>
          </MobileNav>
        </div>
      </div>
    </div>
  );
}
