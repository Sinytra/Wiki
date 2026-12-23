import markdown, { ComponentPatcher, DocumentationMarkdown } from '@repo/markdown';
import { PageLinks, ProjectContentContext, ProjectContext, RenderedDocsPage } from '@repo/shared/types/service';
import { ProjectPage } from '@sinytra/wiki-api-types';
import PrefabUsage from '@/components/docs/shared/prefab/PrefabUsage';
import CraftingRecipe from '@/components/docs/shared/CraftingRecipe';
import ProjectRecipe from '@/components/docs/shared/game/ProjectRecipe';
import PrefabObtaining from '@/components/docs/shared/prefab/PrefabObtaining';
import Callout from '@/components/docs/shared/Callout';
import LinkAwareHeading from '@/components/docs/LinkAwareHeading';
import { BindableAsset } from '@/components/docs/shared/asset/Asset';
import { BindableRecipeUsage } from '@/components/docs/shared/game/RecipeUsage';
import CodeHikeCode from '@repo/ui/blocks/markdown/CodeHikeCode';
import CodeTabs from '@repo/ui/blocks/markdown/CodeTabs';
import DocsLink from '@/components/docs/shared/DocsLink';
import ExtendedImg from '@/components/docs/shared/ExtendedImg';
import VideoEmbed from '@/components/docs/shared/VideoEmbed';
import ExtendedLink from '@/components/docs/shared/ExtendedLink';
import ContentLink from '@/components/docs/shared/ContentLink';
import { BindableAudio } from '@/components/docs/shared/asset/Audio';
import TooltipText from '@/components/docs/shared/util/TooltipText';
import service from '@/lib/service';
import { contentContextKey, contextKey, docsPageKey, requestCache } from '@repo/service/server';

async function renderDocsPageUncached(
  path: string[],
  optional: boolean,
  ctx: ProjectContext
): Promise<RenderedDocsPage | null> {
  const raw = (await service.docs.getPage(path, optional, ctx)) || null;
  return renderMarkdownPage(raw, ctx);
}

const renderDocsPageCached = requestCache(renderDocsPageUncached, docsPageKey);

export async function renderDocsPage(
  path: string[],
  optional: boolean,
  ctx: ProjectContext,
  patcher?: ComponentPatcher
): Promise<RenderedDocsPage | null> {
  if (patcher) {
    const raw = (await service.docs.getPage(path, optional, ctx)) || null;
    return renderMarkdownPage(raw, ctx, patcher);
  }
  return renderDocsPageCached(path, optional, ctx);
}

const renderDocsIndexPageCached = requestCache(
  async (ctx: ProjectContext) => renderMarkdownPage((await service.docs.getIndexPage(ctx)) || null, ctx),
  contextKey
);

export async function renderDocsIndexPage(
  ctx: ProjectContext,
  patcher?: ComponentPatcher
): Promise<RenderedDocsPage | null> {
  if (patcher) {
    return renderMarkdownPage((await service.docs.getIndexPage(ctx)) || null, ctx, patcher);
  }
  return renderDocsIndexPageCached(ctx);
}

export const renderProjectContentPage = requestCache(
  async (id: string, ctx: ProjectContext | ProjectContentContext): Promise<RenderedDocsPage | null> => {
    const page = await service.content.getPage(id, ctx);
    const patcher: ComponentPatcher = (c) => ({
      PrefabUsage: PrefabUsage.bind(null, ctx),
      PrefabObtaining: PrefabObtaining.bind(null, ctx),
      ...c
    });
    return renderMarkdownPage(page, ctx, patcher);
  },
  contentContextKey
);

async function renderMarkdownPage(
  page: ProjectPage | null,
  ctx: ProjectContext | ProjectContentContext,
  patcher?: ComponentPatcher
): Promise<RenderedDocsPage | null> {
  if (page) {
    const content = await renderMarkdownInternal(page.content, page.links, false, ctx, patcher);
    return {
      frontmatter: page.frontmatter,
      content,
      edit_url: page.edit_url,
      properties: page.properties,
      links: page.links,
      translations: page.translations
    };
  }
  return null;
}

export async function renderInlineMarkdown(
  text: string,
  ctx: ProjectContext | ProjectContentContext,
  links: PageLinks
): Promise<DocumentationMarkdown> {
  return await renderMarkdownInternal(text, links, true, ctx);
}

export async function renderSectionMarkdown(
  text: string,
  ctx: ProjectContext,
  links: PageLinks,
  sectionId: string
): Promise<DocumentationMarkdown> {
  const patcher: ComponentPatcher = (c) => ({ ...c, h1: LinkAwareHeading });
  return await renderMarkdownInternal(text, links, false, ctx, patcher, sectionId);
}

async function renderMarkdownInternal(
  text: string,
  links: PageLinks,
  inline: boolean,
  ctx: ProjectContext | ProjectContentContext,
  patcher?: ComponentPatcher,
  sectionId?: string
): Promise<DocumentationMarkdown> {
  const components = {
    Asset: BindableAsset.bind(null, ctx),
    Audio: BindableAudio.bind(null, ctx),
    CraftingRecipe: CraftingRecipe.bind(null, ctx),
    ProjectRecipe: ProjectRecipe.bind(null, ctx),
    RecipeUsage: BindableRecipeUsage.bind(null, ctx),
    h2: LinkAwareHeading,
    a: ExtendedLink.bind(null, ctx, links),
    img: ExtendedImg.bind(null, ctx),
    Callout,
    CodeHikeCode,
    CodeTabs,
    VideoEmbed,
    hint: TooltipText,
    // Deprecated TODO Remove
    ModAsset: BindableAsset.bind(null, ctx),
    ContentLink: ContentLink.bind(null, ctx),
    DocsLink: DocsLink.bind(null, ctx)
  };

  return await markdown.renderDocumentationMarkdown(text, components, inline, patcher, { sectionId });
}
