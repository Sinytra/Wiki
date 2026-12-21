import service from '@/lib/service';
import { getCanonicalLocalePrefix, pageTranslations } from '@/lib/seo';
import { plainTextError, plainTextNotFound, rawPageResponse } from '@/lib/discovery/rawPage';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { ProjectPage } from '@sinytra/wiki-api-types';
import { ProjectContext } from '@repo/shared/types/service';

interface RawPageRouteOptions {
  errorMessage: string;
  notFoundMessage: string;
  getPage: (ctx: ProjectContext) => Promise<ProjectPage | null | undefined>;
  getPath: (locale: string) => string;
}

export async function handleRawPageRoute(params: ProjectRouteParams, options: RawPageRouteOptions): Promise<Response> {
  const { slug, version, locale } = params;
  const ctx = { id: slug, version, locale };
  let project;
  let page;

  try {
    project = await service.project.get(ctx);
    page = await options.getPage(ctx);
  } catch (e) {
    return plainTextError(options.errorMessage, e);
  }

  if (!project || !page) {
    return plainTextNotFound(options.notFoundMessage);
  }

  return rawPageResponse(
    page,
    options.getPath,
    params,
    getCanonicalLocalePrefix(locale, pageTranslations(project, page))
  );
}
