import { setContextLocale } from '@/lib/locales/routing';
import service from '@/lib/service';
import { notFound } from 'next/navigation';
import DocsEntryPage from '@/components/docs/body/DocsEntryPage';
import { getTranslations } from 'next-intl/server';
import DocsContentTOCSidebar from '@/components/docs/side/content/DocsContentTOCSidebar';
import DocsContentMetaSidebar from '@/components/docs/side/content/DocsContentMetaSidebar';
import { Metadata } from 'next';
import { pageTranslations, projectPageMetadata } from '@/lib/seo';
import markdown from '@repo/markdown';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { ContentFileTree, ProjectContentContext, RenderedDocsPage } from '@repo/shared/types/service';
import TogglableContent from '@/components/docs/content/TogglableContent';
import ContentChangelog from '@/components/docs/content/ContentChangelog';
import ContentListFooter from '@/components/docs/ContentListFooter';
import DocsContentPageToolsFooter from '@/components/docs/layout/DocsContentPageToolsFooter';
import issuesApi from '@repo/shared/api/issuesApi';
import DocsPageErrorBase from '@/components/docs/error/DocsPageErrorBase';
import { contentPagePath } from '@/lib/discovery/navigation';
import DocsFloatingNav from '@/components/docs/layout/DocsFloatingNav';
import FooterPlacements from '@/components/util/FooterPlacements';
import DocsRelatedPages from '@/components/docs/side/DocsRelatedPages';
import ImageZoomProvider from '@/components/docs/shared/zoom/ImageZoomProvider';
import { renderProjectContentPage } from '@/lib/docs/render';

interface Props {
  params: Promise<{
    slug: string;
    version: string;
    locale: string;
    id: string;
  }>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { id: encodedId, slug, version, locale } = params;
  const id = decodeURIComponent(encodedId);
  const ctx = { id: slug, version, locale, contentId: id } satisfies ProjectContentContext;

  const project = await service.project.get(ctx);
  if (!project) {
    return {};
  }

  const [page, platformProject] = await Promise.all([
    service.content.getPage(id, ctx),
    service.project.platform(project)
  ]);
  if (!page || !platformProject) {
    return {};
  }
  const { frontmatter } = page;

  const descriptionPromise = (async () => {
    try {
      const rendered = await renderProjectContentPage(id, ctx);
      return rendered?.content.description;
    } catch {
      return markdown.describeMarkdown(page.content);
    }
  })();

  const [iconUrl, description] = await Promise.all([
    frontmatter.icon
      ? service.assets.get(frontmatter.icon, ctx)
      : frontmatter.id?.[0]
        ? service.assets.getItem(frontmatter.id[0], ctx)
        : Promise.resolve(null),
    descriptionPromise
  ]);

  return {
    ...(frontmatter.title ? { title: frontmatter.title } : {}),
    ...projectPageMetadata(project, params, {
      path: (prefix) => contentPagePath({ ...params, locale: prefix }, id),
      description,
      image: { id },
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

export default async function ContentEntryPage(props: Props) {
  const params = await props.params;
  setContextLocale(params.locale);
  const ref = decodeURIComponent(params.id);

  const ctx = {
    id: params.slug,
    version: params.version,
    locale: params.locale,
    contentId: ref
  } satisfies ProjectContentContext;

  const [project, t, u] = await Promise.all([
    service.project.get(ctx),
    getTranslations('DocsContentRightSidebar'),
    getTranslations('ContentChangelog')
  ]);
  if (!project) {
    return notFound();
  }

  let page: RenderedDocsPage | null;
  let contents: ContentFileTree | null;
  try {
    [page, contents] = await Promise.all([renderProjectContentPage(ref, ctx), service.content.getTree(ctx)]);
  } catch (e) {
    console.error('FATAL error rendering content page', e);

    await issuesApi.reportPageRenderFailure(project, ctx.contentId, e, ctx.version, ctx.locale);

    return <DocsPageErrorBase />;
  }
  if (!page) {
    return notFound();
  }

  const headings = page.content.metadata.headings || [];

  const RightSidebar = ({ className, placement }: { className?: string; placement?: boolean }) => (
    <DocsContentMetaSidebar
      className={className}
      project={project}
      title={t('title')}
      ctx={ctx}
      page={page}
      placement={placement}
    />
  );

  return (
    <>
      <div className="flex w-full max-w-[1700px] flex-1 flex-row justify-center gap-4 wide-layout:justify-between">
        <ClientLocaleProvider keys={['DocsNonContentRightSidebar', 'DocsFloatingNav']}>
          <DocsContentTOCSidebar
            headings={headings}
            footer={<DocsRelatedPages ctx={ctx} links={page.links} current={{ type: 'content', ref }} />}
          />
        </ClientLocaleProvider>

        <main className="min-h-[86vh] flex-1 overflow-auto px-2 pt-2 pb-4 sm:min-h-auto sm:max-w-5xl xl:px-0">
          {/* Inner sidebar for small reading width */}
          <DocsEntryPage page={page} project={project} rightSidebar={<RightSidebar className="wide-layout:hidden" />} />

          {page.frontmatter.history && (
            <TogglableContent title={u('toggle')} className="mb-6">
              <ContentChangelog changelog={page.frontmatter.history} />
            </TogglableContent>
          )}

          <DocsContentPageToolsFooter
            className="mb-6"
            project={project.id}
            local={project.local}
            id={ref}
            editUrl={page.edit_url}
          />

          <FooterPlacements />

          {contents && <ContentListFooter currentId={ref} project={project} contents={contents} ctx={ctx} />}
        </main>

        {/* Outer sidebar for large screens */}
        <ImageZoomProvider>
          <RightSidebar className="hidden wide-layout:flex" placement />
        </ImageZoomProvider>

        <DocsFloatingNav className="sm:hidden" />
      </div>
    </>
  );
}
