import { createService, remoteServiceProviderFactory } from '@repo/service/server';
import { localServiceProviderFactory } from '@repo/previewer';

const service = createService([localServiceProviderFactory, remoteServiceProviderFactory]);

export default service;
