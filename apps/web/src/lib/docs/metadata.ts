import type { Metadata } from 'next';
import markdown from '@repo/markdown';
import type { AssetLocation } from '@repo/shared/assets';
import type { PlatformProject } from '@repo/shared/platforms';
import type { ProjectRouteParams } from '@repo/shared/types/routes';
import type { RenderedDocsPage } from '@repo/shared/types/service';
import type { ProjectData, ProjectPage } from '@sinytra/wiki-api-types';
import { LocalizedPath, pageTranslations, projectPageMetadata } from '@/lib/seo';

export async function resolvePageDescription(
  renderPage: () => Promise<RenderedDocsPage | null>,
  content: string
): Promise<string | undefined> {
  try {
    const rendered = await renderPage();
    return rendered?.content.description;
  } catch {
    return markdown.describeMarkdown(content);
  }
}

interface ProjectEntryMetadataOptions {
  project: ProjectData;
  platformProject: PlatformProject;
  params: ProjectRouteParams;
  page: ProjectPage;
  path: LocalizedPath;
  description?: string;
  image?: Record<string, string>;
  iconUrl?: AssetLocation | null;
}

export function projectEntryMetadata({
  project,
  platformProject,
  params,
  page,
  path,
  description,
  image,
  iconUrl
}: ProjectEntryMetadataOptions): Metadata {
  return {
    ...(page.frontmatter.title ? { title: page.frontmatter.title } : {}),
    ...projectPageMetadata(project, params, {
      path,
      description,
      image,
      markdown: true,
      translations: pageTranslations(project, page)
    }),
    other: {
      docs_source_mod: platformProject.name,
      docs_source_icon: platformProject.icon_url,
      // @ts-expect-error optional
      docs_icon: iconUrl ? iconUrl.src : undefined
    }
  };
}
