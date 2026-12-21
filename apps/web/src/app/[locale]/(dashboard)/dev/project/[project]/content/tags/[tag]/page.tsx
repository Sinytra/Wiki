import { parseAsInteger, parseAsString } from 'nuqs/server';
import { DEFAULT_DOCS_VERSION } from '@repo/shared/constants';
import { getTranslations } from 'next-intl/server';
import DevProjectItemsTable from '@/components/dashboard/dev/table/DevProjectItemsTable';
import { BreadcrumbLink, BreadcrumbPage } from '@repo/ui/components/breadcrumb';
import DevBreadcrumb from '@/components/dashboard/dev/navigation/DevBreadcrumb';
import { handleApiCall } from '@/lib/apiCall';
import { devProjectApi } from '@repo/service/server';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import { useTranslations } from 'next-intl';
import DevProjectTableEmptyState from '@/components/dashboard/dev/table/DevProjectTableEmptyState';
import * as React from 'react';
import navigation from '@/lib/discovery/navigation';

type Properties = {
  params: Promise<{
    locale: string;
    project: string;
    tag: string;
  }>;
  searchParams: Promise<{
    query?: string | string[];
    page?: string | string[];
    version?: string;
  }>;
};

function EmptyItemTableTagState() {
  const t = useTranslations('DevProjectTagItemsTable.empty');

  return (
    <DevProjectTableEmptyState>
      <p className="text-base">{t('title')}</p>
      <p>{t('desc')}</p>
    </DevProjectTableEmptyState>
  );
}

export default async function DevProjectContentTagItemsPage(props: Properties) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const t = await getTranslations('DevProjectContentTagsPage');
  const project = handleApiCall(await devProjectApi.getProject(params.project));

  const tag = decodeURIComponent(params.tag);
  const query = parseAsString.withDefault('').parseServerSide(searchParams.query);
  const version = parseAsString.parseServerSide(searchParams.version);
  const page = parseAsInteger.withDefault(1).parseServerSide(searchParams.page);

  const content = handleApiCall(
    await devProjectApi.getProjectContentTagItems(params.project, tag, {
      query,
      page: page.toString(),
      version
    })
  );

  return (
    <div>
      <DevBreadcrumb
        home={
          <BreadcrumbLink asChild>
            <LocaleNavLink href={navigation.getDevProjectContentPath(params.project, 'tags')}>
              {t('title')}
            </LocaleNavLink>
          </BreadcrumbLink>
        }
      >
        <BreadcrumbPage className="font-mono text-xsm text-primary">{tag}</BreadcrumbPage>
      </DevBreadcrumb>

      <DevProjectItemsTable
        data={content}
        versions={project.version_names || []}
        ctx={{
          locale: params.locale,
          id: params.project,
          version: DEFAULT_DOCS_VERSION
        }}
        page={page}
        emptyState={<EmptyItemTableTagState />}
      />
    </div>
  );
}
