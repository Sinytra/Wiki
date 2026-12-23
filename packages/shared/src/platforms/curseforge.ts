import { PlatformProject, PlatformProjectAuthor, ProjectPlatformProvider } from './universal';
import env from '@repo/shared/env';
import { ProjectNotFoundError } from './exception';
import { fetchCachedJson } from './fetch';
import { sortGameVersions } from './gameVersions';
import { ProjectType } from '@sinytra/wiki-api-types';

const curseForgeApiBaseUrlV1: string = 'https://api.curseforge.com/v1';
const minecraftGameId = 432;

const curseforgeProjectTypes: Record<number, ProjectType> = {
  6: 'mod',
  12: 'resourcepack',
  6945: 'datapack',
  6552: 'shader',
  4471: 'modpack',
  5: 'plugin'
};

const curseforgeLoaders: Record<number, string> = {
  1: 'forge',
  2: 'cauldron',
  3: 'liteloader',
  4: 'fabric',
  5: 'quilt',
  6: 'neoforge'
};

const socialLinkTypes = {
  discord: 2,
  patreon: 7,
  paypal: 15,
  kofi: 18,
  buyMeACoffee: 19
};

const projectTypePaths: Record<ProjectType, string> = {
  mod: 'mc-mods',
  resourcepack: 'texture-packs',
  datapack: 'data-packs',
  shader: 'shaders',
  modpack: 'modpacks',
  plugin: 'bukkit-plugins'
};

interface CurseForgeProject {
  id: number;
  name: string;
  slug: string;
  summary: string;
  logo?: {
    url: string;
  };
  categories?: CurseForgeCategory[];
  authors?: CurseForgeAuthor[];
  latestFilesIndexes?: CurseForgeFile[];
  links?: {
    websiteUrl: string;
    sourceUrl: string;
    issuesUrl?: string | null;
  };
  socialLinks?: CurseForgeSocialLink[] | null;
  screenshots?: CurseForgeScreenshot[];
  classId: number;
}

interface CurseForgeSocialLink {
  type: number;
  url: string;
}

interface CurseForgeFile {
  gameVersion: string;
  modLoader?: number | null;
}

interface CurseForgeScreenshot {
  title: string;
  description: string;
  thumbnailUrl: string;
  url: string;
}

interface CurseForgeCategory {
  name: string;
  slug: string;
}

interface CurseForgeAuthor {
  id: number;
  name: string;
  url: string;
}

interface CurseForgeDescriptionResponse {
  data: string;
}

interface PaginatedResults<T> {
  data: T[];
  pagination: {
    index: number;
    pageSize: number;
    resultCount: number;
    totalCount: number;
  };
}

function shouldUsePlaceholder(): boolean {
  return !process.env.CF_API_KEY && env.isPreview();
}

function getProjectLoaders(files: CurseForgeFile[]): string[] {
  const loaders = files.map((f) => curseforgeLoaders[f.modLoader ?? 0]).filter((l) => l !== undefined);
  return [...new Set(loaders)];
}

function getSocialLink(project: CurseForgeProject, type: number): string | undefined {
  return project.socialLinks?.find((link) => link.type === type)?.url || undefined;
}

async function getProject(slug: string): Promise<PlatformProject> {
  // CF API is not public, so we provide placeholder metadata in local previews
  if (shouldUsePlaceholder()) {
    return {
      slug,
      name: slug,
      summary: '',
      description: '',
      icon_url: '',
      categories: [],
      game_versions: [],
      license: undefined,
      source_url: '',

      platform: 'curseforge',
      project_url: getProjectURL(slug, 'mod'),
      extra: {
        authors: []
      },
      type: 'mod',
      is_placeholder: true
    };
  }

  const project = await getCurseForgeProject(slug);
  const description = await getProjectDescription(project.id);
  const type = curseforgeProjectTypes[project.classId] || 'mod';

  return {
    slug: project.slug,
    name: project.name,
    summary: project.summary,
    description,
    icon_url: project.logo?.url ?? '',
    categories: (project.categories ?? []).map((c) => c.slug),
    game_versions: sortGameVersions((project.latestFilesIndexes ?? []).map((i) => i.gameVersion)),
    license: undefined, // CF does not provide this information
    source_url: project.links?.sourceUrl,
    discord_url: getSocialLink(project, socialLinkTypes.discord),
    issues_url: project.links?.issuesUrl || undefined,
    kofi_url: getSocialLink(project, socialLinkTypes.kofi),
    patreon_url: getSocialLink(project, socialLinkTypes.patreon),
    donate_url: getSocialLink(project, socialLinkTypes.paypal) ?? getSocialLink(project, socialLinkTypes.buyMeACoffee),
    loaders: getProjectLoaders(project.latestFilesIndexes ?? []),
    gallery: (project.screenshots ?? []).map((image) => ({
      url: image.url,
      thumbnail_url: image.thumbnailUrl || image.url,
      title: image.title || undefined,
      description: image.description || undefined
    })),

    platform: 'curseforge',
    project_url: getProjectURL(project.slug, type),
    extra: {
      authors: (project.authors ?? []).map((a) => ({ name: a.name, url: a.url }) satisfies PlatformProjectAuthor)
    },
    type
  };
}

async function getProjectAuthors(source: PlatformProject): Promise<PlatformProjectAuthor[]> {
  return source.extra?.authors ?? [];
}

function getProjectURL(slugOrId: string, type: ProjectType): string {
  if (slugOrId.match(/^\d+$/)) {
    return `https://www.curseforge.com/projects/${slugOrId}`;
  }

  const base = projectTypePaths[type] ?? projectTypePaths.mod;
  return `https://www.curseforge.com/minecraft/${base}/${slugOrId}`;
}

async function getCurseForgeProject(slug: string): Promise<CurseForgeProject> {
  if (isNumeric(slug)) {
    try {
      const results = await fetchCurseForgeApiInternal<{ data: CurseForgeProject }>(`/mods/${slug}`, slug);
      return results.data;
    } catch (error) {
      console.error('Error fetching project by ID', slug, error);
    }
  }

  const results = await fetchCurseForgeApiInternal<PaginatedResults<CurseForgeProject>>(
    `/mods/search?gameId=${minecraftGameId}&slug=${slug}`,
    slug
  );
  if (results.pagination.resultCount === 1 && results.data.length === 1) {
    return results.data[0]!;
  }

  if (results.pagination.resultCount === 0) {
    throw new ProjectNotFoundError(`No project found for slug ${slug}`);
  }

  throw new Error(`Multiple projects found for slug '${slug}'`);
}

async function getProjectDescription(id: number): Promise<string> {
  const result = await fetchCurseForgeApiInternal<CurseForgeDescriptionResponse>(
    `/mods/${id}/description`,
    id.toString()
  );
  return result.data;
}

async function fetchCurseForgeApiInternal<T>(
  path: string,
  projectSlug: string,
  headers?: Record<string, string>
): Promise<T> {
  if (!process.env.CF_API_KEY) {
    throw new Error('Missing CurseForge API (CF_API_KEY)');
  }

  return fetchCachedJson<T>({
    baseUrl: curseForgeApiBaseUrlV1,
    path,
    platform: 'curseforge',
    projectSlug,
    errorPrefix: 'Failed to fetch CurseForge API',
    headers: { 'x-api-key': process.env.CF_API_KEY, ...headers }
  });
}

function isNumeric(str: string) {
  return !isNaN(Number(str)) && !isNaN(parseFloat(str));
}

export const curseForgeModPlatform: ProjectPlatformProvider = {
  getProject,
  getProjectAuthors,
  getProjectURL
};
