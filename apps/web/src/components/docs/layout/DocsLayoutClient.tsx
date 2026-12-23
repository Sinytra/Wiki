import { ReactNode } from 'react';
import DocsSubNavBar from '@/components/docs/layout/DocsSubNavBar';
import { PlatformProject } from '@repo/shared/platforms';
import { ProjectData } from '@sinytra/wiki-api-types';

interface DocsLayoutClientProps {
  locale: string;
  version: string;
  project: ProjectData;
  platformProject: PlatformProject;
  children: ReactNode;
}

export default function DocsLayoutClient({
  project,
  platformProject,
  locale,
  version,
  children
}: DocsLayoutClientProps) {
  const { icon_url, summary } = platformProject;

  return (
    <div className="flex flex-col gap-3">
      <div className="h-subnav">
        <DocsSubNavBar project={project} platformProject={{ icon_url, summary }} locale={locale} version={version} />
      </div>

      <div className="flex flex-1 flex-col items-center bg-primary text-primary">{children}</div>
    </div>
  );
}
