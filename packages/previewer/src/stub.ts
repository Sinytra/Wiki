import type { ServiceProviderFactory } from '@repo/shared/types/service';
import type { ResourceLocation } from '@sinytra/wiki-api-types';
import type { LocalDocumentationSource } from './localDocsPages';

export { type LocalDocumentationSource } from './localDocsPages';

export const localService = {
  async getLocalAssetFile(_location: ResourceLocation, _ctx: unknown): Promise<string | null> {
    return null;
  }
};

export const localServiceProviderFactory: ServiceProviderFactory = {
  isAvailable() {
    return false;
  },
  create() {
    throw new Error('Local previewer is not available in this build');
  }
};

const previewer = {
  async getLocalDocumentationSources(): Promise<LocalDocumentationSource[]> {
    return [];
  }
};

export default previewer;
