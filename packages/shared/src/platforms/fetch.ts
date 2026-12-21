import { time } from '@repo/shared/constants';
import { ProjectNotFoundError } from './exception';

interface CachedJsonFetchOptions {
  baseUrl: string;
  path: string;
  platform: string;
  projectSlug: string;
  errorPrefix: string;
  headers?: Record<string, string>;
  notFoundIsProjectNotFound?: boolean;
}

export async function fetchCachedJson<T>({
  baseUrl,
  path,
  platform,
  projectSlug,
  errorPrefix,
  headers,
  notFoundIsProjectNotFound = false
}: CachedJsonFetchOptions): Promise<T> {
  const response = await fetch(baseUrl + path, {
    headers,
    cache: 'force-cache',
    next: {
      tags: [`${platform}:${projectSlug}`],
      revalidate: time.ONE_MONTH
    }
  });
  if (!response.ok) {
    const message = `${errorPrefix}: ${response.status}`;
    if (notFoundIsProjectNotFound && response.status === 404) {
      throw new ProjectNotFoundError(message);
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}
