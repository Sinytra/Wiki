import service from '@/lib/service';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { docsHomepagePath } from '@/lib/discovery/navigation';
import { handleRawPageRoute } from '@/lib/discovery/rawPageRoute';

export async function GET(_request: Request, props: { params: Promise<ProjectRouteParams> }) {
  const params = await props.params;
  const { slug, version, locale } = params;

  return handleRawPageRoute(params, {
    errorMessage: `Failed to read the documentation homepage of project '${slug}'.`,
    notFoundMessage: `Project '${slug}' has no documentation homepage for version '${version}' in locale '${locale}'.`,
    getPage: (ctx) => service.docs.getIndexPage(ctx),
    getPath: (prefix) => docsHomepagePath({ ...params, locale: prefix })
  });
}
