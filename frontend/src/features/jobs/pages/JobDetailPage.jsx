import {useMutation,useQueryClient} from '@tanstack/react-query';
import {saveJob} from '@/api/candidateApi';
import {USE_MOCK} from '@/mocks/utils';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getJob } from '@/api/jobApi';
import { useAuth } from '@/auth/AuthContext';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Spinner from '@/components/ui/Spinner';
import { JOB_LEVELS, WORK_TYPES } from '@/utils/constants';
import { formatDate, formatSalaryRange, labelOf } from '@/utils/format';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const qc=useQueryClient();
  const save=useMutation({mutationFn:()=>saveJob(user,id),onSuccess:()=>qc.invalidateQueries({queryKey:["saved-jobs",user.email]})});
  const { data: job, isLoading, isError, error, refetch } = useQuery({ queryKey: ['job', id], queryFn: () => getJob(id) });

  if (isLoading) return <Spinner />;
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />;

  const required = job.skills.filter((s) => s.isRequired);
  const preferred = job.skills.filter((s) => !s.isRequired);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <header className="rounded-xl border border-slate-200 bg-white p-5">
          <h1 className="text-2xl font-semibold">{job.title}</h1>
          <p className="mt-1 text-slate-600">
            {job.company && <Link to={`/companies/${job.company.id}`} className="hover:underline">{job.company.name}</Link>}
            {job.company?.verified && <span className="ml-2"><Badge tone="green">Đã xác minh</Badge></span>}
          </p>
          <p className="mt-3 text-xl font-semibold text-emerald-700">{formatSalaryRange(job.salaryMin, job.salaryMax)}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600 sm:grid-cols-4">
            <div><dt className="text-xs text-slate-400">Địa điểm</dt><dd>{job.location}</dd></div>
            <div><dt className="text-xs text-slate-400">Hình thức</dt><dd>{labelOf(WORK_TYPES, job.workType)}</dd></div>
            <div><dt className="text-xs text-slate-400">Cấp bậc</dt><dd>{labelOf(JOB_LEVELS, job.level)}</dd></div>
            <div><dt className="text-xs text-slate-400">Hạn nộp</dt><dd>{formatDate(job.deadline)}</dd></div>
          </dl>
        </header>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold">Mô tả công việc</h2>
          <p className="whitespace-pre-line text-sm text-slate-700">{job.description}</p>
          <h2 className="mb-2 mt-5 font-semibold">Yêu cầu</h2>
          <p className="whitespace-pre-line text-sm text-slate-700">{job.requirements}</p>
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold">Kỹ năng</h2>
          <p className="mb-1 text-xs text-slate-500">Bắt buộc</p>
          <div className="mb-3 flex flex-wrap gap-2">{required.map((s) => <Badge key={s.id} tone="blue">{s.name}</Badge>)}</div>
          {preferred.length > 0 && (
            <>
              <p className="mb-1 text-xs text-slate-500">Ưu tiên</p>
              <div className="flex flex-wrap gap-2">{preferred.map((s) => <Badge key={s.id}>{s.name}</Badge>)}</div>
            </>
          )}
        </section>

        {/* Khu vực Match Score: Nhi (FR-MAT-01, 02) nối API vào đây */}
        {user?.role === 'candidate' && (
          <section className="rounded-xl border border-dashed border-brand-500 bg-brand-50 p-5">
            <Button disabled={!USE_MOCK || save.isPending} onClick={()=>save.mutate()}>Lưu việc làm</Button>{save.isSuccess&&<p role="status">Đã lưu (demo)</p>}{!USE_MOCK&&<p>API lưu việc chưa có.</p>}<ErrorMessage error={save.error}/><h2 className="mt-3 font-semibold text-brand-700">Độ phù hợp của bạn</h2>
            <p className="mt-1 text-sm text-slate-600">Match Score + kỹ năng khớp/thiếu sẽ hiển thị ở đây.</p>
            <Link to={`/candidate/skill-gap/${job.id}`} className="mt-2 inline-block text-sm text-brand-700 underline">Xem kỹ năng còn thiếu</Link>
          </section>
        )}

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          {!user && (
            <Link to="/login" state={{ from: `/jobs/${job.id}` }}>
              <Button className="w-full">Đăng nhập để ứng tuyển</Button>
            </Link>
          )}
          {user?.role === 'candidate' && (
            // TODO(Nhi, FR-APP-01): mở form ứng tuyển (CV + cover letter)
            <Button className="w-full" disabled>Ứng tuyển (đang phát triển)</Button>
          )}
          {user && user.role !== 'candidate' && <Alert tone="info">Chỉ tài khoản ứng viên mới ứng tuyển được.</Alert>}
        </section>
      </aside>
    </div>
  );
}
