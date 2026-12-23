import { renderDocsIndexPage, renderSectionMarkdown } from '@/lib/docs/render';
import issuesApi from '@repo/shared/api/issuesApi';
import markdown, { DocsEntryMetadata, MarkdownError } from '@repo/markdown';
import { RenderedMarkdownContent } from '@/components/docs/body/MarkdownContent';
import { ProjectContext } from '@repo/shared/types/service';
import { Homepage, HomepageSection, ProjectData } from '@sinytra/wiki-api-types';
import { PlatformProject } from '@repo/shared/platforms';
import { ReactNode } from 'react';
import HomepageSectionBody from '@/components/docs/project/HomepageSectionBody';
import DocsEntryPage from '@/components/docs/body/DocsEntryPage';

interface RenderedHomepage {
  content: ReactNode;
  metadata: DocsEntryMetadata;
}

export async function renderHomepage(
  project: ProjectData,
  platformProject: PlatformProject,
  ctx: ProjectContext
): Promise<RenderedHomepage | null | undefined> {
  let indexPageFailed = false;
  try {
    const result = await renderDocsIndexPage(ctx);
    if (result) {
      const content = <DocsEntryPage project={project} page={result} isIndexPage />;
      return { content, metadata: result.content.metadata };
    }
  } catch (err) {
    indexPageFailed = true;
    console.error('Error rendering homepage!', err);

    await issuesApi.reportPageRenderFailure(project, '(docs index page)', err, ctx.version ?? null, ctx.locale ?? null);
  }
  // File does not exist, fallback to project desc
  if (platformProject.is_placeholder || !platformProject.description) {
    return indexPageFailed ? undefined : null;
  }
  try {
    const rendered = await markdown.renderCommonMarkdown(platformProject.description);
    const content = <RenderedMarkdownContent htmlContent={rendered.content} />;
    return { content, metadata: rendered.metadata };
  } catch (e) {
    console.error('Error rendering homepage', e);
    return undefined;
  }
}

export async function renderPlatformDescription(platformProject: PlatformProject): Promise<ReactNode> {
  if (platformProject.is_placeholder || !platformProject.description) {
    return null;
  }
  try {
    const summary = await markdown.renderMarkdownSummary(platformProject.description);
    return summary ? (
      <div className="line-clamp-7 [&_article>div>:last-child]:mb-0">
        <RenderedMarkdownContent htmlContent={summary} />
      </div>
    ) : null;
  } catch (e) {
    console.error('Error rendering project description', e);
    return undefined;
  }
}

async function renderSectionBody(
  { id, body }: HomepageSection,
  project: ProjectData,
  homepage: Homepage,
  ctx: ProjectContext
): Promise<ReactNode> {
  if (!body) {
    return null;
  }
  try {
    const { content } = await renderSectionMarkdown(body, ctx, homepage.resolved_links, id);
    return <HomepageSectionBody>{content}</HomepageSectionBody>;
  } catch (e) {
    console.error(`Error rendering homepage section '${id}'`, e);

    const path = `homepage.toml (sections.${id})`;
    await issuesApi.reportPageRenderFailure(project, path, e, ctx.version ?? null, ctx.locale ?? null);
    if (!project.local) {
      return undefined;
    }
    return (
      <pre className="overflow-x-auto rounded-sm border border-destructive p-3 text-sm">
        {path}: {e instanceof MarkdownError ? e.details : String(e)}
      </pre>
    );
  }
}

export async function renderSectionBodies(
  project: ProjectData,
  homepage: Homepage,
  ctx: ProjectContext
): Promise<Record<string, ReactNode>> {
  const bodies = await Promise.all(
    homepage.sections.map(async (section) => [section.id, await renderSectionBody(section, project, homepage, ctx)])
  );
  return Object.fromEntries(bodies);
}

export async function RenderedDocsHomepage({
  content,
  placeholder,
  errorPlaceholder
}: {
  content?: RenderedHomepage | null;
  placeholder?: ReactNode;
  errorPlaceholder?: ReactNode;
}) {
  return content === undefined ? errorPlaceholder : content == null ? placeholder : content.content;
}
