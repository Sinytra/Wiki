import { ServiceProviderFactory } from '@repo/shared/types/service';
import { serviceProviderFactory as remoteServiceProviderFactory } from '@/lib/service/remoteService';
import { localServiceProviderFactory } from '@repo/previewer';

export const serviceProviders: ServiceProviderFactory[] = [localServiceProviderFactory, remoteServiceProviderFactory];
