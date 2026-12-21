import { adminApi } from '@repo/service/server';
import { TableSearchParams } from '@repo/shared/types/routes';
import AdminAccessKeysTable from '@/components/dashboard/admin/table/AdminAccessKeysTable';
import AdminTablePage from '@/components/dashboard/admin/AdminTablePage';

type Properties = {
  searchParams: Promise<TableSearchParams>;
};

export default function AccessKeysPage(props: Properties) {
  return (
    <AdminTablePage
      searchParams={props.searchParams}
      namespace="AdminAccessKeys"
      load={(query, page) => adminApi.getAccessKeys({ query, page: page.toString() })}
      renderTable={(content, page) => <AdminAccessKeysTable data={content} page={page} />}
    />
  );
}
