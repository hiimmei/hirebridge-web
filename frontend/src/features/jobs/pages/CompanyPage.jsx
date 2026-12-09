import { USE_MOCK } from '@/mocks/utils';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { getCompany } from '@/api/companyApi';
import { listJobs } from '@/api/jobApi';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Spinner from '@/components/ui/Spinner';
import useCatalog from '@/hooks/useCatalog';
import JobCard from '../components/JobCard';

export default function CompanyPage() {
  const { id } = useParams();
  const { industries } = useCatalog();
  const company = useQuery({ queryKey: ['company', id], queryFn: () => getCompany(id) });
  const jobs = useQuery({ queryKey: ['companyJobs', id], enabled: USE_MOCK, queryFn: () => listJobs({ companyId: id, pageSize: 20 }) });

  if (company.isLoading) return <Spinner />;
  if (company.isError) return <ErrorMessage error={company.error} onRetry={company.refetch} />;
  const c = company.data;
  const items = USE_MOCK ? jobs.data?.items : c.jobs;

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold">{c.name}</h1>
          {c.verifiedStatus === 'verified' && <Badge tone="green">Đã xác minh</Badge>}
        </div>
        <p className="mt-1 text-sm text-slate-500">
          {industries.find((i) => i.id === c.industryId)?.name} · {c.size} nhân sự · {c.address}
        </p>
        <p className="mt-3 text-sm text-slate-700">{c.description}</p>
        {c.website && /^https?:\/\//i.test(c.website) && <a href={c.website} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand-700 underline">{c.website}</a>}
        {/* Responsiveness (FR-APP-06, Nhi tính thật; hiện là dữ liệu mock) */}
        {c.responsiveness && <p className="mt-4 text-sm">
          <span className="font-medium">Độ phản hồi:</span> {c.responsiveness.rate}% đơn được phản hồi · trung bình {c.responsiveness.avgDays} ngày
        </p>}
      </header>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Đang tuyển</h2>
        {jobs.isLoading && <Spinner />}{jobs.isError && <ErrorMessage error={jobs.error} onRetry={jobs.refetch} />}
        {items?.length === 0 && <EmptyState title="Công ty chưa có tin tuyển dụng nào" />}
        <div className="space-y-4">{items?.map((j) => <JobCard key={j.id} job={j} />)}</div>
      </section>
    </div>
  );
}
