import { NextRequest } from 'next/server';
import devProjectApi, { DeployCredentials } from '@/lib/service/api/devProjectApi';

const AUTH_PREFIX = /^(bearer|token)\s+/i;
const JWT_SEGMENT_COUNT = 3;

export async function POST(request: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;

  const token = request.headers.get('Authorization')?.replace(AUTH_PREFIX, '').trim();
  if (!token) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const credentials: DeployCredentials = {
    type: token.split('.').length === JWT_SEGMENT_COUNT ? 'github_oidc' : 'github_token',
    token
  };

  const response = await devProjectApi.deployProject(params.slug, credentials);
  if (!response.success) {
    const status = 'status' in response && response.status >= 400 && response.status < 500 ? response.status : 502;
    return Response.json({ error: response.error }, { status });
  }

  return Response.json({ message: 'Docs page cache invalidated successfully' });
}
