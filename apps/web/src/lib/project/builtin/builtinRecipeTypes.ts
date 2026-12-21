import { getTranslations } from 'next-intl/server';
import resourceLocation, { DEFAULT_NAMESPACE } from '@repo/shared/resourceLocation';

// TODO Move to backend
async function getRecipeTypeName(id: string): Promise<string | null> {
  const loc = resourceLocation.parse(id);
  if (!loc || loc.namespace != DEFAULT_NAMESPACE) {
    return null;
  }

  const t = (await getTranslations('BuiltinRecipeTypes')) as unknown as (key: string) => string;
  return t(loc.path);
}

export default {
  getRecipeTypeName
};
