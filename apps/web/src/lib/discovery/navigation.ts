import { ProjectRouteParams } from '@repo/shared/types/routes';

function getProjectLink(id: string): string {
  return `/project/${id}`;
}

export function projectPath({ slug, version }: Pick<ProjectRouteParams, 'slug' | 'version'>): string {
  return `/project/${slug}/${version}`;
}

function getDevProjectPath(id: string): string {
  return `/dev/project/${id}`;
}

function getDevProjectContentPath(id: string, path = ''): string {
  return `${getDevProjectPath(id)}/content${path ? `/${path}` : ''}`;
}

function getDevProjectDeploymentsPath(id: string): string {
  return `${getDevProjectPath(id)}/deployments`;
}

function getDevProjectDeploymentPath(id: string, deploymentId: string): string {
  return `${getDevProjectDeploymentsPath(id)}/${deploymentId}`;
}

function getBlogPostLink(slug: string): string {
  return `/blog/${slug}`;
}

function authorDashboard(): string {
  return '/dev';
}

export function projectBasePath({ locale, slug, version }: ProjectRouteParams): string {
  return `/${locale}${projectPath({ slug, version })}`;
}

export function projectLlmsTxtPath(params: ProjectRouteParams): string {
  return `${projectBasePath(params)}/llms.txt`;
}

export function docsHomepagePath(params: ProjectRouteParams): string {
  return `${projectBasePath(params)}/docs`;
}

export function docsPagePath(params: ProjectRouteParams, path: string[]): string {
  return `${docsHomepagePath(params)}/${path.join('/')}`;
}

export function contentHomePath(params: ProjectRouteParams): string {
  return `${projectBasePath(params)}/content`;
}

export function contentPagePath(params: ProjectRouteParams, id: string): string {
  return `${contentHomePath(params)}/${encodeURIComponent(id)}`;
}

export default {
  getProjectLink,
  getDevProjectPath,
  getDevProjectContentPath,
  getDevProjectDeploymentsPath,
  getDevProjectDeploymentPath,
  getBlogPostLink,
  authorDashboard
};
