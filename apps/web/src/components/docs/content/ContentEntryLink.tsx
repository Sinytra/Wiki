import Asset from '@/components/docs/shared/asset/Asset';
import PageLink from '@/components/docs/PageLink';
import { ProjectContext } from '@repo/shared/types/service';
import { getInternalWikiLink } from '@repo/shared/gameContent';
import { cn } from '@repo/ui/lib/utils';
import { ContentFileTreeEntry } from '@sinytra/wiki-api-types';

interface Props {
  entry: ContentFileTreeEntry;
  ctx: ProjectContext;
  className?: string;
}

export default function ContentEntryLink({ entry, ctx, className }: Props) {
  if (entry.type != 'file') {
    throw new Error('Bug? Unexpected ContentEntryLink entry type ' + entry.type);
  }

  return (
    <PageLink
      href={getInternalWikiLink(entry.ref!, ctx)}
      className={cn('flex flex-row items-center gap-1 text-sm', className)}
    >
      <Asset itemSize location={entry.icon || ''} ctx={ctx} />
      {entry.name}
    </PageLink>
  );
}
