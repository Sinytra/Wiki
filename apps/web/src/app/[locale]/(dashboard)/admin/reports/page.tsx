import { moderationApi } from '@repo/service/server';
import AdminReportsTable from '@/components/dashboard/admin/table/AdminReportsTable';
import AdminTablePage from '@/components/dashboard/admin/AdminTablePage';

type Properties = {
  searchParams: Promise<{
    query?: string | string[];
    page?: string | string[];
    version?: string;
  }>;
};

export default function ReportsPage(props: Properties) {
  return (
    <AdminTablePage
      searchParams={props.searchParams}
      namespace="AdminReports"
      load={(query, page) => moderationApi.getProjectReports({ query, page: page.toString() })}
      renderTable={(content, page) => <AdminReportsTable data={content} page={page} />}
    />
  );
}
