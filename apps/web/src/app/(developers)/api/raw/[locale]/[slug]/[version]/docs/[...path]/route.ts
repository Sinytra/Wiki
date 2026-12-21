import service from '@/lib/service';
import { constructPagePath } from '@repo/service/server';
import { DocsRouteParams } from '@repo/shared/types/routes';
import { docsPagePath } from '@/lib/discovery/navigation';
import { handleRawPageRoute } from '@/lib/discovery/rawPageRoute';

interface Props {
  params: Promise<DocsRouteParams>;
}

export async function GET(_request: Request, props: Props) {
  const params = await props.params;
  const { slug, version, locale, path } = params;
  const pagePath = constructPagePath(path);

  return handleRawPageRoute(params, {
    errorMessage: `Failed to read documentation page '${pagePath}' of project '${slug}'.`,
    notFoundMessage: `Project '${slug}' has no documentation page '${pagePath}' for version '${version}' in locale '${locale}'.`,
    getPage: (ctx) => service.docs.getPage(path, false, ctx),
    getPath: (prefix) => docsPagePath({ ...params, locale: prefix }, path)
  });
}
