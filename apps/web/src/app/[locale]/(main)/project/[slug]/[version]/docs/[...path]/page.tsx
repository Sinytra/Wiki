import DocsEntryPage from '@/components/docs/body/DocsEntryPage';
import { Metadata } from 'next';
import { DocsRouteParams } from '@repo/shared/types/routes';
import { pageTranslations, projectPageMetadata } from '@/lib/seo';
import markdown from '@repo/markdown';
import { setContextLocale } from '@/lib/locales/routing';
import service from '@/lib/service';
import { notFound } from 'next/navigation';
import DocsInnerLayoutClient from '@/components/docs/layout/DocsInnerLayoutClient';
import DocsPageFooter from '@/components/docs/layout/DocsPageFooter';
import DocsGuideNonContentRightSidebar from '@/components/docs/side/guide/DocsGuideNonContentRightSidebar';
import { constructPagePath } from '@repo/service/server';
import env from '@repo/shared/env';
import { RenderedDocsPage } from '@repo/shared/types/service';
import issuesApi from '@repo/shared/api/issuesApi';
import DocsGuideContentRightSidebar from '@/components/docs/side/guide/DocsGuideContentRightSidebar';
import DocsPageErrorBase from '@/components/docs/error/DocsPageErrorBase';
import { docsPagePath } from '@/lib/discovery/navigation';
import DocsRelatedPages from '@/components/docs/side/DocsRelatedPages';
import { PlacementSlot } from '@/components/util/PlacementSlot';
import { renderDocsPage } from '@/lib/docs/render';

export async function generateMetadata(props: { params: Promise<DocsRouteParams> }): Promise<Metadata> {
  const params = await props.params;
  const { slug, version, locale, path } = params;
  const ctx = { id: slug, version, locale };

  const project = await service.project.get(ctx);
  if (!project) {
    return {};
  }

  const [page, platformProject] = await Promise.all([
    service.docs.getPage(path, false, ctx),
    service.project.platform(project)
  ]);
  if (!page || !platformProject) {
    return {};
  }
  const { frontmatter } = page;

  const descriptionPromise = (async () => {
    try {
      const rendered = await renderDocsPage(path, false, ctx);
      return rendered?.content.description;
    } catch {
      return markdown.describeMarkdown(page.content);
    }
  })();

  const [iconUrl, description] = await Promise.all([
    frontmatter.icon ? service.assets.get(frontmatter.icon, ctx) : Promise.resolve(null),
    descriptionPromise
  ]);

  return {
    ...(frontmatter.title ? { title: frontmatter.title } : {}),
    ...projectPageMetadata(project, params, {
      path: (prefix) => docsPagePath({ ...params, locale: prefix }, path),
      description,
      image: { path: path.join('/') },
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

export default async function ProjectDocsPage(props: {
  params: Promise<{
    slug: string;
    path: string[];
    locale: string;
    version: string;
  }>;
}) {
  const { slug, version, locale, path } = await props.params;
  const ctx = { id: slug, version, locale };
  setContextLocale(locale);

  const project = await service.project.get(ctx);
  if (!project) {
    return notFound();
  }

  let projectData: Awaited<ReturnType<typeof service.project.layout>>;
  let page: RenderedDocsPage | null;
  try {
    [projectData, page] = await Promise.all([service.project.layout(ctx), renderDocsPage(path, false, ctx)]);
  } catch (e) {
    console.error('FATAL error rendering page', e);

    await issuesApi.reportPageRenderFailure(project, constructPagePath(path), e, version, locale);

    return <DocsPageErrorBase project={project} />;
  }
  if (!projectData || !page) {
    return notFound();
  }

  const headings = page.content.metadata.headings || [];
  const isPreview = env.isPreview();
  const showContentSidebar = page.frontmatter.icon != null;
  const relatedPages = (
    <DocsRelatedPages ctx={ctx} links={page.links} current={{ type: 'docs', ref: path.join('/') }} />
  );
  const placement = (
    <PlacementSlot
      id="docs-side-right-desktop"
      className="mx-auto mt-auto hidden shrink-0 wide-layout:block"
      width={300}
      height={250}
      options={{
        delayLoading: true,
        mediaQuery: '(min-width: 1536px)'
      }}
    />
  );

  return (
    <DocsInnerLayoutClient
      title={page.frontmatter.title || project.name}
      project={project}
      tree={projectData.tree}
      version={version}
      locale={locale}
      rightSidebar={
        showContentSidebar ? (
          <DocsGuideContentRightSidebar
            ctx={ctx}
            frontmatter={page.frontmatter}
            footer={relatedPages}
            placement={placement}
          />
        ) : (
          <DocsGuideNonContentRightSidebar headings={headings} footer={relatedPages} placement={placement} />
        )
      }
      footer={
        <DocsPageFooter editUrl={page.edit_url} slug={slug} path={path} local={project.local} preview={isPreview} />
      }
    >
      <DocsEntryPage page={page} project={project} showHistory={page.frontmatter.history != null} />
    </DocsInnerLayoutClient>
  );
}
