import service from '@/lib/service';
import { findItemPageRef } from '@/lib/project/contentTree';
import { getExternalWikiLink, getInternalWikiLink } from '@repo/shared/gameContent';
import { ProjectContext } from '@repo/shared/types/service';

export async function getItemLink(id: string, ctx: ProjectContext): Promise<string | null> {
  const external = getExternalWikiLink(id);
  if (external) {
    return external;
  }

  const contents = await service.content.getTree(ctx);
  const ref = contents && findItemPageRef(contents, id);
  return ref ? getInternalWikiLink(ref, ctx) : null;
}
