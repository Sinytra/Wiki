import { PlatformProject, PlatformProjectAuthor, ProjectPlatformProvider } from './platforms/universal';
import { modrinthModPlatform } from './platforms/modrinth';
import { curseForgeModPlatform } from './platforms/curseforge';
import { ProjectPlatform, ProjectPlatforms } from '@repo/shared/types/platform';
import { ProjectNotFoundError } from './platforms/exception';
import issuesApi from '@repo/shared/api/issuesApi';
import { ProjectData, ProjectType } from '@sinytra/wiki-api-types';

export * from './platforms/universal';
export * from './platforms/exception';
export { formatGameVersions, getReleasedGameVersions } from './platforms/gameVersions';

export interface IdentifiableProject {
  id: string;
  platforms: ProjectPlatforms;
  name?: string;
  local?: boolean;
}

const providers: { [key in ProjectPlatform]: ProjectPlatformProvider } = {
  modrinth: modrinthModPlatform,
  curseforge: curseForgeModPlatform
};

function getProjectSourcePlatform(id: ProjectPlatform): ProjectPlatformProvider {
  const source: ProjectPlatformProvider | undefined = providers[id];

  if (!source) {
    throw new Error(`Unknown project source ${id}`);
  }

  return source;
}

async function getPlatformProjectOrNull(project: IdentifiableProject): Promise<PlatformProject | null> {
  for (const key in providers) {
    const platform = key as ProjectPlatform;
    const slug = project.platforms[platform];
    if (slug) {
      try {
        return await providers[platform].getProject(slug);
      } catch (err) {
        if (err instanceof ProjectNotFoundError) {
          if (project.local) {
            warnMissingLocalProject(platform, slug);
            return createFallback(project);
          }
          await reportMissingProject(project, platform);
          return null;
        }
        throw err;
      }
    }
  }
  console.error(`No provider found for project ${project.id} on platforms ${JSON.stringify(project.platforms)}`);
  return null;
}

async function getPlatformProject(project: IdentifiableProject): Promise<PlatformProject> {
  return (await getPlatformProjectOrNull(project)) ?? createFallback(project);
}

async function getProjectAuthors(source: PlatformProject, fallback: boolean = true): Promise<PlatformProjectAuthor[]> {
  try {
    return await getProjectSourcePlatform(source.platform).getProjectAuthors(source);
  } catch (err) {
    if (fallback && err instanceof ProjectNotFoundError) {
      return [];
    }
    throw err;
  }
}

function getProjectURL(source: ProjectPlatform, slug: string, type: ProjectType): string {
  return getProjectSourcePlatform(source).getProjectURL(slug, type);
}

const warnedMissingLocalProjects = new Set<string>();

function warnMissingLocalProject(platform: ProjectPlatform, slug: string) {
  const key = `${platform}:${slug}`;
  if (warnedMissingLocalProjects.has(key)) {
    return;
  }

  warnedMissingLocalProjects.add(key);
  console.warn(
    `Project '${slug}' was not found on ${platform}, using placeholder project info. ` +
      `Check the 'platforms' field in your wiki metadata file.`
  );
}

async function reportMissingProject(project: IdentifiableProject, platform: ProjectPlatform) {
  await issuesApi.reportMissingPlatformProject(project as ProjectData, platform);
}

function createFallback(project: IdentifiableProject): PlatformProject {
  return {
    slug: project.platforms.modrinth || project.platforms.curseforge || project.id,
    name: project.name || project.id,
    summary: '',
    description: '',
    icon_url: '',
    categories: [],
    game_versions: [],
    platform: project.platforms.modrinth ? 'modrinth' : 'curseforge',
    project_url: '',
    extra: {
      authors: []
    },
    type: 'mod',
    is_placeholder: false
  };
}

export default {
  getProjectAuthors,
  getProjectURL,
  getPlatformProject,
  getPlatformProjectOrNull
};
