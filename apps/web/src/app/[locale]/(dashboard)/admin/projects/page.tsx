import { adminApi } from '@repo/service/server';
import { TableSearchParams } from '@repo/shared/types/routes';
import AdminProjectsTable from '@/components/dashboard/admin/table/AdminProjectsTable';
import AdminTablePage from '@/components/dashboard/admin/AdminTablePage';

type Properties = {
  searchParams: Promise<TableSearchParams>;
};

export default function AdminProjectsPage(props: Properties) {
  return (
    <AdminTablePage
      searchParams={props.searchParams}
      namespace="AdminProjectsPage"
      load={(query, page) => adminApi.getAllProjects({ query, page: page.toString() })}
      renderTable={(content, page) => <AdminProjectsTable data={content} page={page} />}
    />
  );
}
