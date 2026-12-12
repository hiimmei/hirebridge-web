import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listPending } from '@/api/consultantApi';
import ErrorMessage from '@/components/ui/ErrorMessage';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';

function extractPendingCounts(raw) {
  const unwrapped = raw?.data?.data ?? raw?.data ?? raw ?? {};
  const source =
    unwrapped?.pending && typeof unwrapped.pending === 'object'
      ? unwrapped.pending
      : unwrapped;

  const jobs = Array.isArray(source?.jobs)
    ? source.jobs
    : Array.isArray(unwrapped?.jobs)
    ? unwrapped.jobs
    : [];

  const companies = Array.isArray(source?.companies)
    ? source.companies
    : Array.isArray(unwrapped?.companies)
    ? unwrapped.companies
    : [];

  return {
    jobsCount: jobs.length,
    companiesCount: companies.length,
  };
}

export default function ConsultantDashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pending'],
    queryFn: listPending,
  });

  if (isLoading) return <Spinner />;
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />;

  const { jobsCount, companiesCount } = extractPendingCounts(data);

  const cards = [
    { label: 'Tin chờ duyệt', value: jobsCount },
    { label: 'Công ty chờ xác minh', value: companiesCount },
  ];

  return (
    <div>
      <PageHeader title="Tổng quan Consultant" />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link
            key={c.label}
            to="/consultant/approvals"
            className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md"
          >
            <p className="text-3xl font-bold text-brand-700">{c.value}</p>
            <p className="text-sm text-slate-600">{c.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}