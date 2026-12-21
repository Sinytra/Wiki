import { AssetLocation } from '@repo/shared/assets';
import { ProjectContext, ServiceProvider, ServiceProviderFactory } from '@repo/shared/types/service';
import platforms, { IdentifiableProject } from '@repo/shared/platforms';
import resourceLocation from '@repo/shared/resourceLocation';
import commonService from '../shared/commonService';
import { requestCache } from './requestCache';
import { assetKey, contextKey, contextValueKey, docsPageKey, platformProjectKey, searchProjectsKey } from './cacheKeys';

type AsyncMethodKey<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => Promise<any> ? K : never;
}[keyof T];

export function createService(providers: ServiceProviderFactory[]) {
  const activeProviders: ServiceProvider[] = providers.filter((f) => f.isAvailable()).map((f) => f.create());

  async function proxyServiceCall<T extends AsyncMethodKey<ServiceProvider>>(
    callback: (p: ServiceProvider) => ReturnType<ServiceProvider[T]>
  ): Promise<Awaited<ReturnType<ServiceProvider[T]>> | null> {
    for (const provider of activeProviders) {
      const promise = callback(provider) as ReturnType<ServiceProvider[T]>;
      const result = await promise;
      if (result) {
        return result;
      }
    }
    return null;
  }

  function createProxy<T extends AsyncMethodKey<ServiceProvider>>(
    callback: (p: ServiceProvider, ...args: Parameters<ServiceProvider[T]>) => ReturnType<ServiceProvider[T]>
  ): (...args: Parameters<ServiceProvider[T]>) => Promise<Awaited<ReturnType<ServiceProvider[T]>> | null> {
    return (...args) => proxyServiceCall((p) => callback(p, ...args));
  }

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

  return {
    project: {
      get: getProject,
      layout: getBackendLayout,
      platform: getPlatformProjectOrNull
    },
    assets: {
      get: getAsset,
      getItem: getItemAsset
    },
    docs: {
      getPage: getDocsPage,
      getIndexPage: getDocsIndexPage
    },
    content: {
      getTree: getProjectContents,
      getPage: getProjectContentPage,
      getRecipe: getProjectRecipe,
      getRecipeType,
      getRecipeObtaining: getContentRecipeObtaining,
      getRecipeUsage: getContentRecipeUsage
    },
    search: {
      projects: searchProjects
    }
  };
}

export type WikiService = ReturnType<typeof createService>;
