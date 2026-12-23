import { AssetLocation } from '@repo/shared/assets';
import { constructPagePath } from './serviceUtil';
import { ContentFileTree, ProjectContext, ServiceProvider, ServiceProviderFactory } from '@repo/shared/types/service';
import resourceLocation, { DEFAULT_NAMESPACE } from '@repo/shared/resourceLocation';
import browseApi from './api/browseApi';
import network from '@repo/shared/network';
import { ApiRouteParameters, RequestOptions, ResolveOptions } from '@repo/shared/commonNetwork';
import {
  BrowseResponse,
  Homepage,
  ProjectData,
  ProjectPage,
  RecipeTypeResponse,
  ResolvedGameRecipe,
  ResolvedItem,
  ResourceLocation,
  TreeResponse
} from '@sinytra/wiki-api-types';
import commonService from '../shared/commonService';

async function sendApiRequest(
  project: string,
  path: string,
  parameters?: ApiRouteParameters,
  options?: RequestOptions
) {
  return network.sendSimpleRequest(path, {
    parameters,
    cache: {
      tags: [`backend:${project}`]
    },
    ...options
  });
}

async function resolveNullableApiCall<T extends object = never>(
  callback: () => Promise<Response>,
  options?: ResolveOptions
): Promise<T | null> {
  const res = await network.resolveApiCall<T>(callback, options);
  return res.success && res.data != null && !('error' in res.data) ? res.data : null;
}

async function getProject({ id, version }: ProjectContext): Promise<ProjectData | null> {
  return resolveNullableApiCall(() => sendApiRequest(id, `docs/${id}`, { version }));
}

async function getBackendLayout({ id, version, locale }: ProjectContext): Promise<TreeResponse | null> {
  return resolveNullableApiCall(() => sendApiRequest(id, `docs/${id}/tree`, { version, locale }));
}

async function getHomepage({ id, version, locale }: ProjectContext): Promise<Homepage | null> {
  return resolveNullableApiCall(() => sendApiRequest(id, `docs/${id}/homepage`, { version, locale }), {
    silenceCodes: [404]
  });
}

async function getAsset(location: ResourceLocation, ctx: ProjectContext): Promise<AssetLocation | null> {
  return commonService.getRemoteAssetURL(resourceLocation.toString(location), ctx);
}

async function getItemAsset(location: ResourceLocation, ctx: ProjectContext): Promise<AssetLocation | null> {
  return commonService.getRemoteItemAssetURL(resourceLocation.toString(location), ctx);
}

async function getDocsIndexPage({ id, version, locale }: ProjectContext): Promise<ProjectPage | null> {
  return await resolveNullableApiCall(() =>
    sendApiRequest(
      id,
      `docs/${id}/index`,
      {
        version,
        locale
      },
      { cache: false }
    )
  );
}

async function getDocsPage(
  path: string[],
  optional: boolean,
  { id, version, locale }: ProjectContext
): Promise<ProjectPage | null> {
  return await resolveNullableApiCall(() =>
    sendApiRequest(
      id,
      `docs/${id}/page/${constructPagePath(path)}`,
      {
        version,
        locale,
        optional: optional ? 'true' : null
      },
      { cache: false }
    )
  );
}

async function searchProjects(
  query: string,
  page: number,
  types: string | null,
  sort: string | null
): Promise<BrowseResponse | null> {
  const results = await browseApi.searchProjects({
    query,
    page: page.toString(),
    types,
    sort: sort ?? 'relevance'
  });
  return results.success ? results.data : null;
}

async function getProjectContents({ id, version, locale }: ProjectContext): Promise<ContentFileTree | null> {
  return resolveNullableApiCall(() => sendApiRequest(id, `content/${id}`, { version, locale }, { cache: false }));
}

async function getProjectContentPage(
  ref: string,
  { id: project, version, locale }: ProjectContext
): Promise<ProjectPage | null> {
  return resolveNullableApiCall(() =>
    sendApiRequest(project, `content/${project}/page/${ref}`, { version, locale }, { cache: false })
  );
}

async function getProjectRecipe(
  recipe: string,
  { id, version, locale }: ProjectContext
): Promise<ResolvedGameRecipe | null> {
  return resolveNullableApiCall(() => sendApiRequest(id, `content/${id}/recipe/${recipe}`, { version, locale }));
}

async function getContentRecipeObtaining(
  ref: string,
  { id: project, version, locale }: ProjectContext
): Promise<ResolvedGameRecipe[] | null> {
  return resolveNullableApiCall(() =>
    sendApiRequest(project, `content/${project}/page/${ref}/recipes`, { version, locale }, { cache: false })
  );
}

async function getContentRecipeUsage(
  ref: string,
  { id: project, version, locale }: ProjectContext
): Promise<ResolvedItem[] | null> {
  return resolveNullableApiCall(() =>
    sendApiRequest(project, `content/${project}/page/${ref}/usage`, { version, locale }, { cache: false })
  );
}

async function getRecipeType(
  type: string,
  { id, version, locale }: ProjectContext
): Promise<RecipeTypeResponse | null> {
  const actualProjectId = resourceLocation.parse(type)?.namespace == DEFAULT_NAMESPACE ? DEFAULT_NAMESPACE : id;
  return resolveNullableApiCall(() =>
    sendApiRequest(actualProjectId, `content/${actualProjectId}/recipe-type/${type}`, { version, locale })
  );
}

const serviceProvider: ServiceProvider = {
  getBackendLayout,
  getHomepage,
  getAsset,
  getItemAsset,
  getDocsPage,
  getDocsIndexPage,
  getProject,
  searchProjects,
  getProjectRecipe,
  getProjectContents,
  getProjectContentPage,
  getContentRecipeUsage,
  getContentRecipeObtaining,
  getRecipeType
};

export const serviceProviderFactory: ServiceProviderFactory = {
  isAvailable() {
    return process.env.NEXT_PUBLIC_BACKEND_SERVICE_URL != null;
  },
  create() {
    return serviceProvider;
  }
};
