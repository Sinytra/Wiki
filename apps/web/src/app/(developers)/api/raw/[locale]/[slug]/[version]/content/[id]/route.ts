import service from '@/lib/service';
import { ContentRouteParams } from '@repo/shared/types/routes';
import { contentPagePath } from '@/lib/discovery/navigation';
import { handleRawPageRoute } from '@/lib/discovery/rawPageRoute';

interface Props {
  params: Promise<ContentRouteParams>;
}

export async function GET(_request: Request, props: Props) {
  const params = await props.params;
  const { slug, version, locale, id: encodedId } = params;
  const ref = decodeURIComponent(encodedId);

  return handleRawPageRoute(params, {
    errorMessage: `Failed to read game content page '${ref}' of project '${slug}'.`,
    notFoundMessage: `Project '${slug}' has no game content page '${ref}' for version '${version}' in locale '${locale}'.`,
    getPage: (ctx) => service.content.getPage(ref, ctx),
    getPath: (prefix) => contentPagePath({ ...params, locale: prefix }, ref)
  });
}
