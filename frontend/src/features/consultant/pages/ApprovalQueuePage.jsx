import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { listPending, review } from '@/api/consultantApi';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Modal from '@/components/ui/Modal';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';
import Textarea from '@/components/ui/Textarea';
import { formatSalaryRange } from '@/utils/format';
import { applyServerErrors } from '@/utils/form';

const reasonSchema = z.object({
  reason: z.string().trim().min(10, 'Lý do tối thiểu 10 ký tự'),
});

function toArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object' && Array.isArray(val.items)) return val.items;
  return null;
}

function extractPendingLists(raw) {
  const unwrapped = raw?.data?.data ?? raw?.data ?? raw ?? {};
  const source =
    unwrapped?.pending && typeof unwrapped.pending === 'object'
      ? unwrapped.pending
      : unwrapped;

  const jobs = toArray(source?.jobs) ?? toArray(unwrapped?.jobs) ?? [];
  const companies =
    toArray(source?.companies) ?? toArray(unwrapped?.companies) ?? [];

  return { jobs, companies };
}

function RejectModal({ target, onClose, onSubmit, loading, serverError }) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(reasonSchema) });

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={!!target} title="Từ chối — nhập lý do" onClose={close}>
      <form
        onSubmit={handleSubmit((v) => onSubmit(v.reason, setError))}
        className="space-y-3"
        noValidate
      >
        <ErrorMessage error={serverError} />
        <Textarea
          label="Lý do (gửi cho nhà tuyển dụng)"
          rows={4}
          error={errors.reason?.message}
          {...register('reason')}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={close}>
            Huỷ
          </Button>
          <Button type="submit" variant="danger" loading={loading}>
            Từ chối
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function ApprovalQueuePage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('jobs');
  const [target, setTarget] = useState(null); // { type, id } đang từ chối

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['pending'],
    queryFn: listPending,
  });

  const mutation = useMutation({
    mutationFn: review,
    onSuccess: () => {
      setTarget(null);
      qc.invalidateQueries({ queryKey: ['pending'] });
    },
  });

  const { jobs, companies } = extractPendingLists(data);
  const list = tab === 'jobs' ? jobs : companies;

  const approve = (type, id) => mutation.mutate({ type, id, decision: 'approve' });
  const reject = (reason, setError) =>
    mutation.mutate(
      { ...target, decision: 'reject', reason },
      { onError: (e) => applyServerErrors(e, setError) }
    );

  return (
    <div>
      <PageHeader
        title="Duyệt công ty & tin tuyển dụng"
        subtitle="FR-CON-01 — từ chối bắt buộc có lý do"
      />

      <div role="tablist" className="mb-4 flex gap-2">
        {[
          ['jobs', `Tin tuyển dụng (${jobs.length})`],
          ['companies', `Công ty (${companies.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-4 py-2 text-sm ${
              tab === key
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading && <Spinner />}
      {isError && <ErrorMessage error={error} onRetry={refetch} />}
      {!isLoading && !isError && list.length === 0 && (
        <EmptyState title="Không còn mục nào chờ duyệt" />
      )}

      <div className="space-y-3">
        {list.map((item) => (
          <article
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="min-w-0">
              <h3 className="font-semibold">{item.title || item.name}</h3>
              {tab === 'jobs' ? (
                <p className="text-sm text-slate-600">
                  {item.companyName ?? item.company_name} · {item.location} ·{' '}
                  {formatSalaryRange(
                    item.salaryMin ?? item.salary_min,
                    item.salaryMax ?? item.salary_max
                  )}
                </p>
              ) : (
                <p className="text-sm text-slate-600">
                  MST: {item.taxCode ?? item.tax_code} · {item.website}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="danger"
                onClick={() =>
                  setTarget({
                    type: tab === 'jobs' ? 'job' : 'company',
                    id: item.id,
                  })
                }
              >
                Từ chối
              </Button>
              <Button
                loading={mutation.isPending && mutation.variables?.id === item.id}
                onClick={() =>
                  approve(tab === 'jobs' ? 'job' : 'company', item.id)
                }
              >
                Duyệt
              </Button>
            </div>
          </article>
        ))}
      </div>

      <RejectModal
        target={target}
        onClose={() => setTarget(null)}
        onSubmit={reject}
        loading={mutation.isPending}
        serverError={
          mutation.isError && !mutation.error?.errors?.reason
            ? mutation.error
            : null
        }
      />
    </div>
  );
}