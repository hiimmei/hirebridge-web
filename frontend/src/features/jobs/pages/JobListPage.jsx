import { USE_MOCK } from '@/mocks/utils';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { listJobs } from '@/api/jobApi';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';
import ErrorMessage from '@/components/ui/ErrorMessage';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import Select from '@/components/ui/Select';
import JobCard from '../components/JobCard';
import JobFilters from '../components/JobFilters';

const FILTER_KEYS = ['keyword', 'location', 'level', 'workType', 'salaryMin', 'salaryMax', 'industryId', 'skillId'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'salary_desc', label: 'Lương cao nhất' },
];

// Toàn bộ bộ lọc + trang nằm trên URL (?keyword=...&page=2) -> chia sẻ link, nút Back hoạt động.
export default function JobListPage() {
  const [sp, setSp] = useSearchParams();
  const values = Object.fromEntries(FILTER_KEYS.map((k) => [k, sp.get(k) || '']));
  const sort = sp.get('sort') || 'newest';
  const rawPage = Number(sp.get('page') || 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const setParam = (key, value) => {
    const next = new URLSearchParams(sp);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page'); // đổi bộ lọc -> về trang 1
    setSp(next);
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['jobs', values, sort, page],
    queryFn: () => listJobs({ ...values, sort, page, pageSize: 10 }),
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader title="Việc làm cho sinh viên mới ra trường & junior" subtitle="Mọi tin đều hiển thị mức lương và do Consultant kiểm duyệt." />
      {USE_MOCK ? <JobFilters values={values} onChange={setParam} onReset={() => setSp({})} /> : <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm">Backend Phase 1: danh sách phân trang; bộ lọc nâng cao chưa được kết nối.</p>}

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-slate-600" aria-live="polite">
          {data ? `${data.pagination.totalItems} việc làm` : ''} {isFetching && !isLoading && '· đang cập nhật...'}
        </p>
        {USE_MOCK && <Select aria-label="Sắp xếp" value={sort} onChange={(e) => setParam('sort', e.target.value)} options={SORT_OPTIONS} />}
      </div>

      {isLoading && <Spinner />}
      {isError && <ErrorMessage error={error} onRetry={refetch} />}
      {data && data.items.length === 0 && <EmptyState title="Không có việc làm phù hợp" description="Thử bỏ bớt bộ lọc hoặc đổi từ khoá." />}
      {data && data.items.length > 0 && (
        <div className="space-y-4">
          {data.items.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
      {data && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onChange={(p) => {
            setParam('page', String(p));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}
