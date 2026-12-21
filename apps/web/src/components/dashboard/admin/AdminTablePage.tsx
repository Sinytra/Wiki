import { ReactNode } from 'react';
import { parseAsInteger, parseAsString } from 'nuqs/server';
import { getTranslations } from 'next-intl/server';
import type { useTranslations } from 'next-intl';
import DevProjectPageTitle from '@/components/dashboard/dev/project/DevProjectPageTitle';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { TableSearchParams } from '@repo/shared/types/routes';
import { handleApiCall } from '@/lib/apiCall';
import type { ApiCallResult } from '@repo/shared/commonNetwork';

interface AdminTablePageProps<T> {
  searchParams: Promise<TableSearchParams>;
  namespace: Parameters<typeof useTranslations>[0];
  load: (query: string, page: number) => Promise<ApiCallResult<T>>;
  renderTable: (data: T, page: number) => ReactNode;
}

export default async function AdminTablePage<T>({
  searchParams,
  namespace,
  load,
  renderTable
}: AdminTablePageProps<T>) {
  const params = await searchParams;
  const t = await getTranslations(namespace);
  const query = parseAsString.withDefault('').parseServerSide(params.query);
  const page = parseAsInteger.withDefault(1).parseServerSide(params.page);
  const content = handleApiCall(await load(query, page));

  return (
    <div className="space-y-3 pt-1">
      <DevProjectPageTitle title={t('title')} desc={t('desc')} />

      <ClientLocaleProvider keys={['DataTable']}>{renderTable(content, page)}</ClientLocaleProvider>
    </div>
  );
}
