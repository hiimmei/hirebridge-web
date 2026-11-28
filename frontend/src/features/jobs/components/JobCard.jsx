import { Link } from 'react-router-dom';
import { MapPin, Briefcase, GraduationCap } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { formatSalaryRange, labelOf } from '@/utils/format';
import { JOB_LEVELS, WORK_TYPES } from '@/utils/constants';

export default function JobCard({ job }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">
            <Link to={`/jobs/${job.id}`} className="hover:text-brand-700">
              {job.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {job.company && (
              <Link to={`/companies/${job.company.id}`} className="hover:underline">
                {job.company.name}
              </Link>
            )}
            {job.company?.verified && (
              <span className="ml-2">
                <Badge tone="green">Đã xác minh</Badge>
              </span>
            )}
          </p>
        </div>
        <p className="whitespace-nowrap font-semibold text-emerald-700">{formatSalaryRange(job.salaryMin, job.salaryMax)}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden /> {job.location}</span>
        <span className="inline-flex items-center gap-1"><Briefcase size={14} aria-hidden /> {labelOf(WORK_TYPES, job.workType)}</span>
        <span className="inline-flex items-center gap-1"><GraduationCap size={14} aria-hidden /> {labelOf(JOB_LEVELS, job.level)}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {job.skills?.map((s) => (
          <Badge key={s.id} tone={s.isRequired ? 'blue' : 'gray'}>
            {s.name}
          </Badge>
        ))}
      </div>
    </article>
  );
}
