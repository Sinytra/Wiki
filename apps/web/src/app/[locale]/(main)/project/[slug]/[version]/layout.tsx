import { ReactNode } from 'react';
import 'katex/dist/katex.min.css';
import '../../../../../styles/katex.css';
import service from '@/lib/service';
import DocsLayoutClient from '@/components/docs/layout/DocsLayoutClient';
import { notFound } from 'next/navigation';
import LeftSidebarContextProvider from '@/components/docs/side/LeftSidebarContext';
import { Metadata } from 'next';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import LocalSearchSetter from '@/components/navigation/search/LocalSearchSetter';
import { projectBasePath, projectLlmsTxtPath } from '@/lib/discovery/navigation';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { projectPageMetadata, projectWikiMetadata } from '@/lib/seo';
import { getProjectSummary } from '@/lib/project/homepage';

export const fetchCache = 'default-cache';

interface LayoutProps {
  children: ReactNode;
  params: Promise<{
    slug: string;
    version: string;
    locale: string;
  }>;
}

export async function generateMetadata(props: { params: Promise<ProjectRouteParams> }): Promise<Metadata> {
  const params = await props.params;
  const { slug, version, locale } = params;
  const ctx = { id: slug, version, locale };

  const project = await service.project.get(ctx);
  if (!project) {
    return {};
  }

  const platformProject = await service.project.platform(project);
  if (!platformProject) {
    return {};
  }

  const { wikiTitle, overviewTitle, description } = await projectWikiMetadata(project, {
    name: platformProject.name,
    summary: await getProjectSummary(platformProject, ctx)
  });

  return {
    title: {
      default: overviewTitle,
      template: `%s - ${wikiTitle}`
    },
    ...projectPageMetadata(project, params, {
      path: (prefix) => projectBasePath({ ...params, locale: prefix }),
      description
    })
  };
}

export default async function HomepageLayout(props: LayoutProps) {
  const params = await props.params;
  const { slug, version, locale } = params;
  const ctx = { id: slug, version, locale };
  const { children } = props;

  const project = await service.project.get(ctx);
  if (!project) {
    return notFound();
  }

  const platformProject = await service.project.platform(project);
  if (!platformProject) {
    return notFound();
  }

  const { icon_url } = platformProject;
  const summary = await getProjectSummary(platformProject, ctx);

  return (
    <LeftSidebarContextProvider>
      <link rel="describedby" href={projectLlmsTxtPath(params)} />

      <LocalSearchSetter project={project}>
        <ClientLocaleProvider
          keys={[
            'DocsPageError',
            'DocsPageNotFound',
            'ProjectTypes',
            'ProjectCategories',
            'PageEditControls',
            'DocsSubNavBar',
            'DocsVersionSelector',
            'LanguageSelect',
            'ModVersionRange',
            'DocsFloatingNav',
            'ImageZoom'
          ]}
        >
          <DocsLayoutClient project={project} locale={locale} version={version} platformProject={{ icon_url, summary }}>
            {children}
          </DocsLayoutClient>
        </ClientLocaleProvider>
      </LocalSearchSetter>
    </LeftSidebarContextProvider>
  );
}
