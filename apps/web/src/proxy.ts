import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@repo/shared/routing';
import authSession from '@/lib/authSession';

const handleIntlRouting = createMiddleware(routing);

function handleI18nRouting(request: NextRequest): NextResponse {
  const response = handleIntlRouting(request);
  if (response.headers.has('x-middleware-rewrite')) {
    response.headers.delete('x-middleware-rewrite');
    response.headers.set('x-middleware-next', '1');
  }
  return response;
}

export const config = {
  matcher: [
    '/((?:admin|dev|report).*|(?!api|blog|_vercel/insights|_vercel/speed-insights|_next/static|_next/image|static/.+|opengraph-image|favicon.ico|robots.txt|sitemap.xml|llms.txt|ads.txt|.*\\.png$)(?:(?=.*:)|(?!(?:en|de|fr|es|it|cs|hu|pl|ms|ms_Ar|tr|sv|uk|ru|ja|ko|zh_cn|zh_tw)(?:(?!/admin|/dev|/report)|$))).*)'
  ]
};

export async function proxy(request: NextRequest, _response: NextResponse) {
  // Legacy content page names
  const contentMatch = request.nextUrl.pathname.match(/^\/([^/]+)\/project\/([^/]+)\/([^/]+)\/content\/([^/]*:[^/]*)$/);
  if (contentMatch) {
    const [, lang, id, version, contentId] = contentMatch;
    const cleanId = contentId!.replace(/.*:/, '');
    const newPathname = `/${lang}/project/${id}/${version}/content/${cleanId}`;
    return NextResponse.redirect(new URL(newPathname, request.url));
  }

  if (request.nextUrl.pathname.match(/^(\/[^/]+)?\/(?:dev|admin|report)/)) {
    const localResp = handleI18nRouting(request);
    if (localResp.status !== 200) {
      return localResp;
    }

    const authed = authSession.isAuthenticated(request.cookies);
    if (!authed) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    return localResp;
  }

  return handleI18nRouting(request);
}
