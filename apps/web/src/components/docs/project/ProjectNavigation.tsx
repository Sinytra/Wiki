import { getTranslations } from 'next-intl/server';
import { BookMarkedIcon, BoxIcon, FileTextIcon } from 'lucide-react';
import { Homepage, ProjectData } from '@sinytra/wiki-api-types';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { getResolvedLinkUrl } from '@repo/shared/gameContent';
import { NavigationCard, NavigationGroup } from '@/components/docs/project/NavigationCard';
import { contentHomePath, docsHomepagePath } from '@/lib/discovery/navigation';

export default async function ProjectNavigation({
  project,
  homepage: { featured },
  params
}: {
  project: ProjectData;
  homepage: Homepage;
  params: ProjectRouteParams;
}) {
  const t = await getTranslations('ProjectHomepage.navigation');
  const ctx = { id: params.slug, version: params.version, locale: params.locale };
  const { page_count, content_count } = project.info;

  return (
    <div className="flex flex-col gap-5">
      {featured.length > 0 && (
        <NavigationGroup title={t('featured.title')}>
          {featured.map((page) => (
            <NavigationCard
              key={`${page.type}:${page.ref}`}
              title={page.title ?? page.ref}
              desc={page.type === 'docs' ? t('featured.docs') : t('featured.content')}
              href={(getResolvedLinkUrl(ctx, page) ?? '') + (page.options ?? '')}
              icon={page.type === 'docs' ? FileTextIcon : BoxIcon}
              asset={page.icon}
              ctx={ctx}
            />
          ))}
        </NavigationGroup>
      )}
      <NavigationGroup title={featured.length > 0 ? t('browse.title') : undefined}>
        <NavigationCard
          title={t('browse.docs')}
          desc={t('browse.pages', { pages: page_count })}
          href={docsHomepagePath(params)}
          icon={BookMarkedIcon}
          ctx={ctx}
        />
        {content_count > 0 && (
          <NavigationCard
            title={t('browse.content')}
            desc={t('browse.pages', { pages: content_count })}
            href={contentHomePath(params)}
            icon={BoxIcon}
            ctx={ctx}
          />
        )}
      </NavigationGroup>
    </div>
  );
}
