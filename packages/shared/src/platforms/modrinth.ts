import { PlatformProject, PlatformProjectAuthor, ProjectPlatformProvider, ProjectSide } from './universal';
import env from '@repo/shared/env';
import { AVAILABLE_PROJECT_TYPES } from '@repo/shared/types/service';
import { fetchCachedJson } from './fetch';
import { sortGameVersions } from './gameVersions';
import { ProjectType } from '@sinytra/wiki-api-types';

const userAgent: string = 'Sinytra/modded-wiki/1.0.0' + (env.isPreview() ? '/local' : '');
const modrinthApiBaseUrlV3: string = 'https://api.modrinth.com/v3';

interface ModrinthProject {
  slug: string;
  name: string;
  summary: string;
  description: string;
  icon_url: string;
  categories?: string[];
  game_versions?: string[];
  license?: ModrinthProjectLicense;
  organization?: string;
  project_types?: string[];
  link_urls: Record<string, LinkUrl>;
  loaders?: string[];
  mrpack_loaders?: string[];
  environment?: string[];
  gallery?: ModrinthGalleryImage[];
}

interface ModrinthGalleryImage {
  url: string;
  raw_url: string;
  featured: boolean;
  name: string | null;
  description: string | null;
}

interface LinkUrl {
  url: string;
}

interface ModrinthProjectLicense {
  id: string;
  name: string | null;
  url: string | null;
}

interface ModrinthMember {
  user: ModrinthUser;
}

interface ModrinthUser {
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
}

interface ModrinthOrganization {
  name: string;
  slug: string;
  description: string;
  icon_url: string;
  members: ModrinthMember[];
}

const environmentSides: Record<string, ProjectSide> = {
  client_and_server: 'client_and_server',
  client_or_server: 'client_and_server',
  client_or_server_prefers_both: 'client_and_server',
  client_only: 'client',
  client_only_server_optional: 'client',
  singleplayer_only: 'client',
  server_only: 'server',
  server_only_client_optional: 'server',
  dedicated_server_only: 'server'
};

function getProjectSide(environments: string[]): ProjectSide | undefined {
  const sides = new Set(environments.map((e) => environmentSides[e]).filter((s) => s !== undefined));
  return sides.size > 1 ? 'client_and_server' : [...sides][0];
}

async function getProject(slug: string): Promise<PlatformProject> {
  const mrProject = await getModrinthProject(slug);
  const type =
    !mrProject.project_types?.length || !AVAILABLE_PROJECT_TYPES.includes(mrProject.project_types[0] as ProjectType)
      ? 'mod'
      : (mrProject.project_types[0] as ProjectType);

  const gallery = [...(mrProject.gallery ?? [])]
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .map((image) => ({
      url: image.raw_url,
      thumbnail_url: image.url,
      title: image.name || undefined,
      description: image.description || undefined
    }));

  return {
    slug: mrProject.slug,
    name: mrProject.name,
    summary: mrProject.summary,
    description: mrProject.description,
    icon_url: mrProject.icon_url,
    categories: mrProject.categories ?? [],
    game_versions: sortGameVersions(mrProject.game_versions ?? []),
    license: mrProject.license
      ? {
          id: mrProject.license.id,
          name: mrProject.license.name,
          url: mrProject.license.url
        }
      : undefined,
    source_url: mrProject.link_urls?.source?.url,
    discord_url: mrProject.link_urls?.discord?.url,
    issues_url: mrProject.link_urls?.issues?.url,
    kofi_url: mrProject.link_urls?.['ko-fi']?.url,
    patreon_url: mrProject.link_urls?.patreon?.url,
    loaders: [...(mrProject.loaders ?? []), ...(mrProject.mrpack_loaders ?? [])],
    side: getProjectSide(mrProject.environment ?? []),
    gallery,

    platform: 'modrinth',
    project_url: getProjectURL(mrProject.slug, type),
    type
  };
}

async function getProjectAuthors(source: PlatformProject): Promise<PlatformProjectAuthor[]> {
  const project = await getModrinthProject(source.slug);

  if (project.organization) {
    const org = await getProjectOrganization(project.slug);
    return [{ name: org.name, url: getOrganizationURL(org) }];
  }

  const members = await getProjectMembers(project.slug);
  return members.map((member) => ({
    name: member.user.username,
    url: getUserURL(member.user)
  }));
}

async function getModrinthProject(slug: string): Promise<ModrinthProject> {
  return fetchModrinthApi<ModrinthProject>(`/project/${slug}`, slug);
}

async function getProjectOrganization(slug: string): Promise<ModrinthOrganization> {
  return fetchModrinthApi(`/project/${slug}/organization`, slug);
}

async function getProjectMembers(slug: string): Promise<ModrinthMember[]> {
  return fetchModrinthApi(`/project/${slug}/members`, slug);
}

async function fetchModrinthApi<T>(path: string, projectSlug: string, headers?: Record<string, string>): Promise<T> {
  return fetchCachedJson<T>({
    baseUrl: modrinthApiBaseUrlV3,
    path,
    platform: 'modrinth',
    projectSlug,
    errorPrefix: 'Failed to fetch Modrinth API',
    headers: { 'User-Agent': userAgent, ...headers },
    notFoundIsProjectNotFound: true
  });
}

function getOrganizationURL(org: ModrinthOrganization) {
  return `https://modrinth.com/organization/${org.slug}`;
}

function getUserURL(user: ModrinthUser) {
  return `https://modrinth.com/user/${user.username}`;
}

function getProjectURL(slugOrId: string, _type: ProjectType): string {
  return `https://modrinth.com/mod/${slugOrId}`;
}

export const modrinthModPlatform: ProjectPlatformProvider = {
  getProject,
  getProjectAuthors,
  getProjectURL
};
