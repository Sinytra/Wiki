import ExpandableCategory from '@/components/docs/util/ExpandableCategory';
import Asset from '@/components/docs/shared/asset/Asset';
import PageLink from '@/components/docs/PageLink';
import { ContentFileTree, ProjectContext } from '@repo/shared/types/service';
import { ContentFileTreeEntry, ProjectData } from '@sinytra/wiki-api-types';
import { useTranslations } from 'next-intl';
import { cn } from '@repo/ui/lib/utils';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import { getInternalWikiLink } from '@repo/shared/gameContent';
import { projectPath } from '@/lib/discovery/navigation';
import { groupRootPages } from '@/lib/project/contentTree';
import { DEFAULT_DOCS_VERSION } from '@repo/shared/constants';

interface Props {
  currentId: string;
  project: ProjectData;
  ctx: ProjectContext;
  contents: ContentFileTree;
}

// TODO Cleanup: navigation.ts links + reusable component for ContentFileTreeEntry
function Category({
  currentId,
  content,
  ctx
}: {
  currentId: string;
  content: ContentFileTreeEntry;
  ctx: ProjectContext;
}) {
  const t = useTranslations('ContentCategory');

  let subCategories: ContentFileTree;
  if (content.children.some((c) => c.type === 'dir')) {
    subCategories = content.children.filter((c) => c.type === 'dir');
    const other = content.children.filter((c) => c.type == 'file');
    if (other.length > 0) {
      subCategories.push({
        name: t('other'),
        children: other,
        type: 'dir',
        path: '',
        item_ids: []
      });
    }
  } else {
    subCategories = [{ name: t('all'), children: content.children, type: 'dir', path: '', item_ids: [] }];
  }

  const active = subCategories.flatMap((c) => c.children).some((c) => c.ref === currentId);

  return (
    <ExpandableCategory name={content.name} defaultOpen={active} className="gap-1.5">
      {subCategories.map((i) => (
        <div
          key={i.path}
          className="flex flex-col gap-2 bg-primary-alt! p-2 first:rounded-t-sm last:rounded-b-sm sm:flex-row sm:items-center"
        >
          <div className="self-center text-right text-sm font-medium sm:w-[1%] sm:min-w-24">{i.name}</div>
          <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(10em,1fr))] gap-2">
            {...i.children.map((c) => (
              <div key={c.path} className="flex w-full flex-row items-center gap-1 text-sm">
                <PageLink
                  href={getInternalWikiLink(c.ref!, ctx)}
                  className={cn(
                    'flex w-full flex-row items-center gap-1 rounded-sm text-sm!',
                    c.ref === currentId && 'bg-primary font-semibold'
                  )}
                >
                  <Asset itemSize location={c.icon || ''} ctx={ctx} />
                  {c.name}
                </PageLink>
              </div>
            ))}
          </div>
        </div>
      ))}
    </ExpandableCategory>
  );
}

export default function ContentListFooter({ currentId, project, ctx, contents }: Props) {
  const t = useTranslations('ProjectContentPage');
  const categoryNames = useTranslations('ContentCategory');
  const categories = groupRootPages(contents, { all: t('title'), other: categoryNames('other') });

  return (
    <div className="not-prose p-2">
      <table
        className={`w-full border-separate rounded-sm border border-tertiary bg-primary-alt p-2.5 [&_td]:border-none [&_tr]:bg-primary-alt`}
      >
        <thead className="mb-2 table w-full">
          <tr>
            <th colSpan={2} className="rounded-sm bg-secondary p-2">
              <LocaleNavLink
                className="underline-offset-4 hover:text-primary/80! hover:underline"
                href={projectPath({ slug: ctx.id, version: ctx.version || DEFAULT_DOCS_VERSION })}
              >
                {project.name}
              </LocaleNavLink>
              <span className="float-right min-w-[1em]">&nbsp;</span>
            </th>
          </tr>
        </thead>
        <tbody className="table w-full">
          {...categories.map((c) => <Category key={c.path} currentId={currentId} content={c} ctx={ctx} />)}
        </tbody>
      </table>
    </div>
  );
}
