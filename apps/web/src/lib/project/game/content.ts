import resourceLocation, { DEFAULT_NAMESPACE } from '@repo/shared/resourceLocation';

import { PageLinks, ProjectContext } from '@repo/shared/types/service';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { ResolvedItem, ResolvedLink, ResolvedLinkType } from '@sinytra/wiki-api-types';

export type TargetLink = {
  title?: string | null;
  url: string;
};

function encodeID(id: string) {
  return id.includes('/') ? encodeURIComponent(id) : id;
}

export type RelatedPage = {
  type: ResolvedLinkType;
  title: string;
  icon: string | null;
  url: string;
};

export type CurrentPage = Pick<ResolvedLink, 'type' | 'ref'>;

const RELATED_PAGE_TYPE_ORDER: ResolvedLinkType[] = ['content', 'docs', 'vanilla'];

function getResolvedLinkUrl(ctx: ProjectContext, resolved: ResolvedLink): string | null {
  switch (resolved.type) {
    case 'vanilla':
      return getVanillaWikiLink(resolved.ref);
    case 'docs':
      return getDocsLink(resolved.ref, ctx);
    case 'content':
      return getInternalWikiLink(resolved.ref, ctx);
    default:
      return null;
  }
}

export function resolveLink(ctx: ProjectContext, links: PageLinks, url: string): TargetLink | null {
  const resolved = links[url];
  if (resolved) {
    const target = getResolvedLinkUrl(ctx, resolved);
    if (target != null) {
      return { title: resolved.title, url: target + (resolved.options ?? '') };
    }
  }
  return null;
}

export function getRelatedPages(
  ctx: ProjectContext,
  links: PageLinks,
  current: CurrentPage,
  limit: number
): RelatedPage[] {
  const seen = new Set<string>([`${current.type}:${current.ref}`]);
  const pages: RelatedPage[] = [];

  for (const link of Object.values(links)) {
    const key = `${link.type}:${link.ref}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);

    const url = getResolvedLinkUrl(ctx, link);
    if (url != null) {
      pages.push({ type: link.type, title: link.title || link.ref, icon: link.icon ?? null, url });
    }
  }

  return pages
    .sort(
      (a, b) =>
        RELATED_PAGE_TYPE_ORDER.indexOf(a.type) - RELATED_PAGE_TYPE_ORDER.indexOf(b.type) ||
        a.title.localeCompare(b.title)
    )
    .slice(0, limit);
}

export function getResolvedItemLink(params: ProjectRouteParams | ProjectContext, item: ResolvedItem): string | null {
  return getExternalWikiLink(item.id) ?? (item.page_ref != null ? getInternalWikiLink(item.page_ref, params) : null);
}

// TODO Phase out
export function getContentLink(params: ProjectRouteParams | ProjectContext, id: string): string {
  const slug = 'slug' in params ? params.slug : params.id;
  return getExternalWikiLink(id) ?? `/${params.locale}/project/${slug}/${params.version}/content/${encodeID(id)}`;
}

export function getInternalWikiLink(ref: string, params: ProjectRouteParams | ProjectContext): string {
  const slug = 'slug' in params ? params.slug : params.id;
  return `/${params.locale}/project/${slug}/${params.version}/content/${ref}`;
}

export function getWikiProjectLink(locale: string, projectId: string): string {
  return `/${locale}/project/${projectId}/latest`;
}

export function getExternalWikiLink(id: string): string | null {
  const loc = resourceLocation.parse(id);
  return loc?.namespace === DEFAULT_NAMESPACE && id.startsWith(DEFAULT_NAMESPACE + ':')
    ? `https://minecraft.wiki/w/${loc.path}`
    : null;
}

export function getVanillaWikiLink(page: string): string {
  return `https://minecraft.wiki/w/${page}`;
}

export function getDocsLink(path: string, ctx: ProjectContext): string {
  return `/${ctx.locale}/project/${ctx.id}/${ctx.version}/docs/${path}`;
}
