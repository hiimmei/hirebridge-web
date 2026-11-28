import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { listPending } from '@/api/consultantApi';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';

export default function ConsultantDashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['pending'], queryFn: listPending });
  if (isLoading) return <Spinner />;
  const cards = [
    { label: 'Tin chờ duyệt', value: data.jobs.length },
    { label: 'Công ty chờ xác minh', value: data.companies.length },
  ];
  return (
    <div>
      <PageHeader title="Tổng quan Consultant" />
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.label} to="/consultant/approvals" className="rounded-xl border border-slate-200 bg-white p-5 hover:shadow-md">
            <p className="text-3xl font-bold text-brand-700">{c.value}</p>
            <p className="text-sm text-slate-600">{c.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
