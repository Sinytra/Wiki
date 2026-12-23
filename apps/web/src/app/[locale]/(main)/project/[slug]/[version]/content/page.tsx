import { notFound } from 'next/navigation';
import Asset from '@/components/docs/shared/asset/Asset';
import PageLink from '@/components/docs/PageLink';
import { getProjectSummary } from '@/lib/project/homepage';
import service from '@/lib/service';
import DocsSubpageTitle from '@/components/docs/layout/DocsSubpageTitle';
import { ContentFileTree, ProjectContext } from '@repo/shared/types/service';
import { ContentFileTreeEntry } from '@sinytra/wiki-api-types';
import { useTranslations } from 'next-intl';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { getInternalWikiLink } from '@repo/shared/gameContent';
import { Fragment } from 'react';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { contentHomePath } from '@/lib/discovery/navigation';
import { projectPageMetadata } from '@/lib/seo';
import { groupRootPages } from '@/lib/project/contentTree';

interface Props {
  params: Promise<ProjectRouteParams>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { slug, version, locale } = params;

  const [project, t] = await Promise.all([
    service.project.get({ id: slug, version, locale }),
    getTranslations('ProjectContentPage')
  ]);
  if (!project) {
    return {};
  }

  return {
    title: t('title'),
    ...projectPageMetadata(project, params, {
      path: (prefix) => contentHomePath({ ...params, locale: prefix })
    })
  };
}

function ContentEntryLink({ entry, ctx }: { entry: ContentFileTreeEntry; ctx: ProjectContext }) {
  if (entry.type != 'file') {
    throw new Error('Bug? Unexpected ContentEntryLink entry type ' + entry.type);
  }

  return (
    <div>
      <PageLink href={getInternalWikiLink(entry.ref!, ctx)} className="flex flex-row items-center gap-1 text-sm">
        <Asset itemSize location={entry.icon || ''} ctx={ctx} />
        {entry.name}
      </PageLink>
    </div>
  );
}

function ContentEntryList({ entries, ctx }: { entries: ContentFileTree; ctx: ProjectContext }) {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(10em,1fr))] gap-2">
      {...entries
        .filter((c) => c.type === 'file')
        .map((c) => (
          <div key={c.ref} className="flex flex-row flex-wrap items-center">
            <ContentEntryLink entry={c} ctx={ctx} />
          </div>
        ))}
    </div>
  );
}

function ContentSubcategory({ entry, ctx }: { entry: ContentFileTreeEntry; ctx: ProjectContext }) {
  if (entry.type != 'dir') {
    throw new Error('Bug? Unexpected ContentCategory entry type ' + entry.type);
  }

  return (
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
      <div className="shrink-0 text-end sm:w-24">
        <span className="text-sm font-medium">{entry.name}</span>
      </div>
      <ContentEntryList entries={entry.children} ctx={ctx} />
    </div>
  );
}

function ContentCategory({ entry, ctx }: { entry: ContentFileTreeEntry; ctx: ProjectContext }) {
  if (entry.type != 'dir') {
    throw new Error('Bug? Unexpected ContentCategory entry type ' + entry.type);
  }

  const t = useTranslations('ContentCategory');
  const enableCategories = entry.children.some((c) => c.type === 'dir');
  const children = entry.children.filter((c) => c.type == 'file');

  if (!enableCategories && children.length === 0) {
    return null;
  }

  return (
    <div className="bg-primary-alt/50">
      <div className="flex flex-col gap-2 rounded-sm border border-tertiary px-3 py-2">
        <span className="border-b border-tertiary pb-1 text-lg font-medium">{entry.name}</span>
        {enableCategories ? (
          <div className="flex flex-col gap-1">
            {...entry.children
              .filter((c) => c.type === 'dir')
              .map((c) => (
                <Fragment key={c.path}>
                  <ContentSubcategory entry={c} ctx={ctx} />
                  <hr className="my-1.5 border-tertiary last:hidden" />
                </Fragment>
              ))}
            {children.length > 0 && (
              <ContentSubcategory
                entry={{ name: t('other'), children, type: 'dir', path: '', item_ids: [] }}
                ctx={ctx}
              />
            )}
          </div>
        ) : (
          <ContentSubcategory entry={{ name: t('all'), children, type: 'dir', path: '', item_ids: [] }} ctx={ctx} />
        )}
      </div>
    </div>
  );
}

export default async function ProjectPage(props: Props) {
  const { slug, version, locale } = await props.params;
  const ctx = { id: slug, version, locale };

  const [project, t, categoryNames] = await Promise.all([
    service.project.get(ctx),
    getTranslations('ProjectContentPage'),
    getTranslations('ContentCategory')
  ]);
  if (!project) {
    return notFound();
  }

  const [platformProject, contents] = await Promise.all([
    service.project.platform(project),
    service.content.getTree(ctx)
  ]);
  if (!platformProject) {
    return notFound();
  }
  if (!contents) {
    notFound();
  }

  const categories = groupRootPages(contents, { all: t('title'), other: categoryNames('other') });

  return (
    <div className="mx-auto mt-1 mb-5 flex w-full max-w-5xl flex-col gap-6">
      <DocsSubpageTitle
        title={project.name}
        description={await getProjectSummary(platformProject, ctx)}
        icon_url={platformProject.icon_url}
        local={project.local}
        subcategory={t('title')}
      />

      <div className="flex flex-col gap-4">
        {...categories.map((e) => <ContentCategory key={e.path} ctx={ctx} entry={e} />)}
      </div>
    </div>
  );
}
