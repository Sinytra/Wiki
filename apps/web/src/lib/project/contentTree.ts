import type { ContentFileTree } from '@repo/shared/types/service';
import type { ContentFileTreeEntry } from '@sinytra/wiki-api-types';

interface RootGroupNames {
  all: string;
  other: string;
}

export function groupRootPages(contents: ContentFileTree, names: RootGroupNames): ContentFileTree {
  const folders = contents.filter((c) => c.type === 'dir');
  const pages = contents.filter((c) => c.type === 'file');
  if (pages.length === 0) {
    return folders;
  }

  const name = folders.length > 0 ? names.other : names.all;
  return [...folders, { name, children: pages, type: 'dir', path: '', item_ids: [] }];
}

function flattenPages(contents: ContentFileTree): ContentFileTreeEntry[] {
  return contents.flatMap((c) => (c.type === 'dir' ? flattenPages(c.children) : [c]));
}

export function findItemPageRef(contents: ContentFileTree, itemId: string): string | null {
  const pages = flattenPages(contents).filter((c) => c.ref && c.item_ids.includes(itemId));
  const dedicated = pages.filter((c) => c.item_ids.length === 1);
  const refs = (dedicated.length > 0 ? dedicated : pages).map((c) => c.ref!);
  return refs.sort()[0] ?? null;
}
