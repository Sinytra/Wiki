import { Homepage } from '@sinytra/wiki-api-types';
import { PlatformProject } from '@repo/shared/platforms';
import { ProjectContext } from '@repo/shared/types/service';
import service from '@/lib/service';

export const DEFAULT_HOMEPAGE: Homepage = {
  sections: [
    { id: 'description', type: 'description' },
    { id: 'gallery', type: 'gallery' },
    { id: 'navigation', type: 'navigation' },
    { id: 'links', type: 'links' }
  ],
  links: [],
  featured: [],
  resolved_links: {}
};

export async function getProjectSummary(platformProject: PlatformProject, ctx: ProjectContext): Promise<string> {
  const homepage = await service.project.homepage(ctx);
  return homepage?.summary ?? platformProject.summary;
}
