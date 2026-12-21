import { setContextLocale } from '@/lib/locales/routing';
import service from '@/lib/service';
import { notFound } from 'next/navigation';
import DocsInnerLayoutClient from '@/components/docs/layout/DocsInnerLayoutClient';
import DocsPageFooter from '@/components/docs/layout/DocsPageFooter';
import DocsGuideNonContentRightSidebar from '@/components/docs/side/guide/DocsGuideNonContentRightSidebar';
import { getTranslations } from 'next-intl/server';
import env from '@repo/shared/env';
import { RenderedDocsHomepage, renderHomepage } from '@/components/docs/DocsHomepage';
import { Metadata } from 'next';
import { docsHomepagePath } from '@/lib/discovery/navigation';
import { pageTranslations, projectPageMetadata } from '@/lib/seo';

interface PageProps {
  params: Promise<{
    slug: string;
    version: string;
    locale: string;
  }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const { slug, version, locale } = params;
  setContextLocale(locale);

  const [project, t, indexPage] = await Promise.all([
    service.getProject({ id: slug, version, locale }),
    getTranslations('ProjectDocsHomepage'),
    service.getDocsIndexPage({ id: slug, version, locale })
  ]);
  if (!project) {
    return {};
  }

  return {
    title: t('title'),
    ...projectPageMetadata(project, params, {
      path: (prefix) => docsHomepagePath({ ...params, locale: prefix }),
      markdown: true,
      translations: pageTranslations(project, indexPage)
    })
  };
}

export default async function ProjectDocsHomepage(props: PageProps) {
  const { slug, version, locale } = await props.params;
  const ctx = { id: slug, version, locale };
  setContextLocale(locale);
  const t = await getTranslations('ProjectDocsHomepage');

  const project = await service.getProject(ctx);
  if (!project) {
    return notFound();
  }

  const [projectData, platformProject] = await Promise.all([
    service.getBackendLayout(ctx),
    service.getPlatformProjectOrNull(project)
  ]);
  if (!projectData || !platformProject) {
    return notFound();
  }

  const content = await renderHomepage(project, platformProject, ctx);
  const headings = content?.metadata.headings || [];
  const isPreview = env.isPreview();

  return (
    <DocsInnerLayoutClient
      title={t('title')}
      project={project}
      tree={projectData.tree}
      version={version}
      locale={locale}
      rightSidebar={<DocsGuideNonContentRightSidebar headings={headings} />}
      footer={<DocsPageFooter slug={slug} preview={isPreview} />}
    >
      <RenderedDocsHomepage content={content} />
    </DocsInnerLayoutClient>
  );
}
