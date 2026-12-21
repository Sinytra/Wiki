import { cache } from 'react';

export type CacheKeyInput = readonly unknown[] | ReadonlyMap<string, unknown> | Record<string, unknown>;

export function createCacheKey(input: CacheKeyInput): string {
  if (input instanceof Map) {
    return JSON.stringify(Object.fromEntries(input));
  }
  return JSON.stringify(input);
}

export function requestCache<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  key: (...args: Args) => CacheKeyInput
): (...args: Args) => Promise<Result> {
  const getStore = cache(() => new Map<string, Promise<Result>>());

  return (...args: Args) => {
    const store = getStore();
    const cacheKey = createCacheKey(key(...args));
    const existing = store.get(cacheKey);
    if (existing != null) {
      return existing;
    }

    const promise = fn(...args);
    store.set(cacheKey, promise);
    return promise;
  };
}
