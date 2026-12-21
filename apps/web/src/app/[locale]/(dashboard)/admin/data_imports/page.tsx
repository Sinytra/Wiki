import { adminApi } from '@repo/service/server';
import { parseAsInteger, parseAsString } from 'nuqs/server';
import { getTranslations } from 'next-intl/server';
import DevProjectPageTitle from '@/components/dashboard/dev/project/DevProjectPageTitle';
import * as React from 'react';
import AdminDataImportsTable from '@/components/dashboard/admin/table/AdminDataImportsTable';
import { handleApiCall } from '@/lib/apiCall';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { TableSearchParams } from '@repo/shared/types/routes';

type Properties = {
  searchParams: Promise<TableSearchParams>;
};

export default async function DataImportsPage(props: Properties) {
  const searchParams = await props.searchParams;
  const t = await getTranslations('AdminDataImports');

  const query = parseAsString.withDefault('').parseServerSide(searchParams.query);
  const page = parseAsInteger.withDefault(1).parseServerSide(searchParams.page);

  const content = handleApiCall(await adminApi.getDataImports({ query, page: page.toString() }));

  return (
    <div className="space-y-3 pt-1">
      <DevProjectPageTitle title={t('title')} desc={t('desc')} />

      <ClientLocaleProvider keys={['DataTable']}>
        <AdminDataImportsTable data={content} page={page} />
      </ClientLocaleProvider>
    </div>
  );
}
