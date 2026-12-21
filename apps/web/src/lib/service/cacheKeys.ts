import { IdentifiableProject } from '@repo/shared/platforms';
import { ProjectContentContext, ProjectContext } from '@repo/shared/types/service';
import { CacheKeyInput } from '@/lib/requestCache';

function contextParts(ctx: ProjectContext): readonly unknown[] {
  return [ctx.id, ctx.version ?? null, ctx.locale ?? null];
}

export function contextKey(ctx: ProjectContext): CacheKeyInput {
  return contextParts(ctx);
}

export function contextValueKey(value: string, ctx: ProjectContext): CacheKeyInput {
  return [...contextParts(ctx), value];
}

export function contentContextKey(id: string, ctx: ProjectContext | ProjectContentContext): CacheKeyInput {
  return [...contextParts(ctx), 'contentId' in ctx ? ctx.contentId : null, id];
}

export function docsPageKey(path: string[], optional: boolean, ctx: ProjectContext): CacheKeyInput {
  return [...contextParts(ctx), path, optional];
}

export function assetKey(location: string, ctx: ProjectContext | null): CacheKeyInput {
  return [location, ctx ? contextParts(ctx) : null];
}

export function platformProjectKey(project: IdentifiableProject): CacheKeyInput {
  return [
    project.id,
    project.name ?? null,
    project.local ?? false,
    project.platforms.curseforge ?? null,
    project.platforms.modrinth ?? null
  ];
}

export function searchProjectsKey(
  query: string,
  page: number,
  types: string | null,
  sort: string | null
): CacheKeyInput {
  return [query, page, types, sort];
}
