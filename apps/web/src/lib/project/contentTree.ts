import type { ContentFileTree } from '@repo/shared/types/service';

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
