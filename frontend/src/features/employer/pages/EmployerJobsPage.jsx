import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { closeJob, listMyJobs } from '@/api/employerJobApi';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import ErrorMessage from '@/components/ui/ErrorMessage';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatDate, formatSalaryRange } from '@/utils/format';

export default function EmployerJobsPage() {
  const qc = useQueryClient();
  const notice = useLocation().state?.notice;
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['myJobs'], queryFn: listMyJobs });
  const close = useMutation({ mutationFn: closeJob, onSuccess: () => qc.invalidateQueries({ queryKey: ['myJobs'] }) });

  return (
    <div>
      <PageHeader title="Tin tuyển dụng của tôi" subtitle="FR-EMP-03, 05" actions={<Link to="/employer/jobs/new"><Button>Đăng tin mới</Button></Link>} />
      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
      {isLoading && <Spinner />}
      {isError && <ErrorMessage error={error} onRetry={refetch} />}
      {data?.length === 0 && <EmptyState title="Bạn chưa đăng tin nào" description="Bấm 'Đăng tin mới' để bắt đầu." />}
      {data?.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Danh sách tin tuyển dụng</caption>
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Tiêu đề</th>
                <th scope="col" className="px-4 py-3">Lương</th>
                <th scope="col" className="px-4 py-3">Hạn nộp</th>
                <th scope="col" className="px-4 py-3">Trạng thái</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Hành động</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-3 font-medium">{j.title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatSalaryRange(j.salaryMin, j.salaryMax)}</td>
                  <td className="px-4 py-3">{formatDate(j.deadline)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={j.status} />
                    {j.status === 'rejected' && <p className="mt-1 max-w-xs text-xs text-red-600">Lý do: {j.rejectReason}</p>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    {j.status !== 'closed' && (
                      <>
                        <Link to={`/employer/jobs/${j.id}/edit`} className="mr-3 text-brand-700 underline">Sửa</Link>
                        <button className="text-red-600 underline" onClick={() => window.confirm('Đóng tin này?') && close.mutate(j.id)}>Đóng tin</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
