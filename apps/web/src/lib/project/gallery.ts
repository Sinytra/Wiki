import { unstable_cache } from 'next/cache';
import { time } from '@repo/shared/constants';
import { PlatformProject, PlatformProjectImage } from '@repo/shared/platforms';

const MAX_IMAGES = 5;
const CHECK_TIMEOUT = 3000;

const checkImageExists = unstable_cache(
  async (url: string) => {
    const response = await fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(CHECK_TIMEOUT)
    });
    if (response.status >= 500) {
      throw new Error(`Failed to check image: ${response.status}`);
    }
    return response.ok;
  },
  ['gallery-image-exists'],
  { revalidate: time.ONE_DAY }
);

async function imageExists({ thumbnail_url }: PlatformProjectImage): Promise<boolean> {
  try {
    return await checkImageExists(thumbnail_url);
  } catch {
    return true;
  }
}

export async function getProjectGallery(project: PlatformProject): Promise<PlatformProjectImage[]> {
  const images = (project.gallery ?? []).slice(0, MAX_IMAGES);
  const existing = await Promise.all(images.map(imageExists));
  return images.filter((_, i) => existing[i]);
}
