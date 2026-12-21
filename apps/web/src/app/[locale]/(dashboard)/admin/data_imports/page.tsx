import { adminApi } from '@repo/service/server';
import { TableSearchParams } from '@repo/shared/types/routes';
import AdminDataImportsTable from '@/components/dashboard/admin/table/AdminDataImportsTable';
import AdminTablePage from '@/components/dashboard/admin/AdminTablePage';

type Properties = {
  searchParams: Promise<TableSearchParams>;
};

export default function DataImportsPage(props: Properties) {
  return (
    <AdminTablePage
      searchParams={props.searchParams}
      namespace="AdminDataImports"
      load={(query, page) => adminApi.getDataImports({ query, page: page.toString() })}
      renderTable={(content, page) => <AdminDataImportsTable data={content} page={page} />}
    />
  );
}
