import { AssetLocation } from '@repo/shared/assets';
import {
  PageLinks,
  ProjectContentContext,
  ProjectContext,
  RenderedDocsPage,
  ServiceProvider
} from '@repo/shared/types/service';
import markdown, { ComponentPatcher, DocumentationMarkdown } from '@repo/markdown';
import resourceLocation from '@repo/shared/resourceLocation';
import { serviceProviders } from '@/lib/service/providers';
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
import { ProjectPage } from '@sinytra/wiki-api-types';
import ExtendedLink from '@/components/docs/shared/ExtendedLink';
import ContentLink from '@/components/docs/shared/ContentLink';
import { BindableAudio } from '@/components/docs/shared/asset/Audio';
import commonService from '@/lib/service/commonService';
import TooltipText from '@/components/docs/shared/util/TooltipText';
import platforms, { IdentifiableProject } from '@repo/shared/platforms';
import { requestCache } from '@/lib/requestCache';
import {
  assetKey,
  contentContextKey,
  contextKey,
  contextValueKey,
  docsPageKey,
  platformProjectKey,
  searchProjectsKey
} from '@/lib/service/cacheKeys';

type AsyncMethodKey<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => Promise<any> ? K : never;
}[keyof T];

function createProxy<T extends AsyncMethodKey<ServiceProvider>>(
  callback: (p: ServiceProvider, ...args: Parameters<ServiceProvider[T]>) => ReturnType<ServiceProvider[T]>
): (...args: Parameters<ServiceProvider[T]>) => Promise<Awaited<ReturnType<ServiceProvider[T]>> | null> {
  return (...args) => proxyServiceCall((p) => callback(p, ...args));
}

async function proxyServiceCall<T extends AsyncMethodKey<ServiceProvider>>(
  callback: (p: ServiceProvider) => ReturnType<ServiceProvider[T]>
): Promise<Awaited<ReturnType<ServiceProvider[T]>> | null> {
  const providers: ServiceProvider[] = serviceProviders.filter((f) => f.isAvailable()).map((f) => f.create());
  for (const provider of providers) {
    const promise = callback(provider) as ReturnType<ServiceProvider[T]>;
    const result = await promise;
    if (result) {
      return result;
    }
  }
  return null;
}

const getProject = requestCache(
  createProxy<'getProject'>((p, ctx) => p.getProject(ctx)),
  contextKey
);
const getBackendLayout = requestCache(
  createProxy<'getBackendLayout'>((p, ctx) => p.getBackendLayout(ctx)),
  contextKey
);
const getPlatformProjectOrNull = requestCache(
  (project: IdentifiableProject) => platforms.getPlatformProjectOrNull(project),
  platformProjectKey
);

async function getAssetUncached(location: string, ctx: ProjectContext | null): Promise<AssetLocation | null> {
  const resource = resourceLocation.parse(location);
  if (!resource) return null;

  // For builtin assets
  const builtin = commonService.getBuiltinAsset(location, resource, ctx);
  if (builtin != null) {
    return builtin;
  }

  if (ctx == null) {
    return null;
  }

  return proxyServiceCall<'getAsset'>((p) => p.getAsset(resource, ctx));
}

async function getItemAssetUncached(location: string, ctx: ProjectContext | null): Promise<AssetLocation | null> {
  const resource = resourceLocation.parse(location);
  if (!resource) return null;

  // For builtin assets
  const builtin = commonService.getBuiltinAsset(location, resource, ctx);
  if (builtin != null) {
    return builtin;
  }

  if (ctx == null) {
    return null;
  }

  return proxyServiceCall<'getItemAsset'>((p) => p.getItemAsset(resource, ctx));
}

const getAsset = requestCache(getAssetUncached, assetKey);
const getItemAsset = requestCache(getItemAssetUncached, assetKey);

const getDocsPage = requestCache(
  createProxy<'getDocsPage'>((p, path, optional, ctx) => p.getDocsPage(path, optional || false, ctx)),
  docsPageKey
);

const getDocsIndexPage = requestCache(
  createProxy<'getDocsIndexPage'>((p, ctx) => p.getDocsIndexPage(ctx)),
  contextKey
);

async function renderDocsPageUncached(
  path: string[],
  optional: boolean,
  ctx: ProjectContext
): Promise<RenderedDocsPage | null> {
  const raw = (await getDocsPage(path, optional, ctx)) || null;
  return renderMarkdownPage(raw, ctx);
}

const renderDocsPageCached = requestCache(renderDocsPageUncached, docsPageKey);

async function renderDocsPage(
  path: string[],
  optional: boolean,
  ctx: ProjectContext,
  patcher?: ComponentPatcher
): Promise<RenderedDocsPage | null> {
  if (patcher) {
    const raw = (await getDocsPage(path, optional, ctx)) || null;
    return renderMarkdownPage(raw, ctx, patcher);
  }
  return renderDocsPageCached(path, optional, ctx);
}

const renderDocsIndexPageCached = requestCache(
  async (ctx: ProjectContext) => renderMarkdownPage((await getDocsIndexPage(ctx)) || null, ctx),
  contextKey
);

async function renderDocsIndexPage(ctx: ProjectContext, patcher?: ComponentPatcher): Promise<RenderedDocsPage | null> {
  if (patcher) {
    return renderMarkdownPage((await getDocsIndexPage(ctx)) || null, ctx, patcher);
  }
  return renderDocsIndexPageCached(ctx);
}

const searchProjects = requestCache(
  createProxy<'searchProjects'>((p, query, page, types, sort) => p.searchProjects(query, page, types, sort)),
  searchProjectsKey
);
const getProjectContents = requestCache(
  createProxy<'getProjectContents'>((p, ctx) => p.getProjectContents(ctx)),
  contextKey
);
const getProjectContentPage = requestCache(
  createProxy<'getProjectContentPage'>((p, id, ctx) => p.getProjectContentPage(id, ctx)),
  contextValueKey
);
const getContentRecipeObtaining = requestCache(
  createProxy<'getContentRecipeObtaining'>((p, id, ctx) => p.getContentRecipeObtaining(id, ctx)),
  contextValueKey
);
const getContentRecipeUsage = requestCache(
  createProxy<'getContentRecipeUsage'>((p, id, ctx) => p.getContentRecipeUsage(id, ctx)),
  contextValueKey
);
const getProjectRecipe = requestCache(
  createProxy<'getProjectRecipe'>((p, recipe, ctx) => p.getProjectRecipe(recipe, ctx)),
  contextValueKey
);
const getRecipeType = requestCache(
  createProxy<'getRecipeType'>((p, type, ctx) => p.getRecipeType(type, ctx)),
  contextValueKey
);

const renderProjectContentPage = requestCache(
  async (id: string, ctx: ProjectContext | ProjectContentContext): Promise<RenderedDocsPage | null> => {
    const page = await getProjectContentPage(id, ctx);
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

async function renderInlineMarkdown(
  text: string,
  ctx: ProjectContext | ProjectContentContext,
  links: PageLinks
): Promise<DocumentationMarkdown> {
  return await renderMarkdownInternal(text, links, true, ctx);
}

async function renderMarkdownInternal(
  text: string,
  links: PageLinks,
  inline: boolean,
  ctx: ProjectContext | ProjectContentContext,
  patcher?: ComponentPatcher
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

  return await markdown.renderDocumentationMarkdown(text, components, inline, patcher);
}

export default {
  getProject,
  getBackendLayout,
  getPlatformProjectOrNull,
  getAsset,
  getItemAsset,
  getDocsPage,
  getDocsIndexPage,
  renderDocsPage,
  renderDocsIndexPage,
  searchProjects,
  getProjectContents,
  getProjectRecipe,
  renderProjectContentPage,
  getContentRecipeUsage,
  getProjectContentPage,
  getContentRecipeObtaining,
  getRecipeType,
  renderInlineMarkdown
};
