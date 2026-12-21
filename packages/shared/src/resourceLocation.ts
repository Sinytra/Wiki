import { ResourceLocation } from '@sinytra/wiki-api-types';

export const DEFAULT_NAMESPACE = 'minecraft';

function toString(location: ResourceLocation): string {
  return `${location.namespace}:${location.path}`;
}

function extractPath(loc: string) {
  return parse(loc)?.path ?? loc;
}

function toDisplayString(loc: string): string {
  return loc.startsWith(':') ? loc.substring(1) : loc;
}

function parse(loc: string): ResourceLocation | null {
  if (loc.length === 0) {
    return null;
  }
  if (loc.includes(':')) {
    const parts = loc.split(':');
    return { namespace: parts[0]!, path: parts[1]! };
  }
  return { namespace: 'minecraft', path: loc };
}

export default {
  toString,
  toDisplayString,
  parse,
  extractPath
};
