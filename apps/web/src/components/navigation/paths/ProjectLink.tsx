import PageLink from '@/components/docs/PageLink';
import navigation from '@/lib/discovery/navigation';
import { ProjectData } from '@sinytra/wiki-api-types';
import type { ReactNode } from 'react';

export default function ProjectLink({ project, children }: { project: ProjectData; children?: ReactNode }) {
  return <PageLink href={navigation.getProjectLink(project.id)}>{children ?? project.name}</PageLink>;
}
