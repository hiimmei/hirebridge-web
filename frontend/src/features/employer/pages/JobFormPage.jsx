import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { getMyJob, saveJob } from '@/api/employerJobApi';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Input from '@/components/ui/Input';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import Textarea from '@/components/ui/Textarea';
import useCatalog from '@/hooks/useCatalog';
import { JOB_LEVELS, WORK_TYPES } from '@/utils/constants';
import { applyServerErrors } from '@/utils/form';

const FALLBACK_LOCATIONS = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai',
  'Làm việc từ xa (Remote)',
  'Khác',
];

const FALLBACK_SKILLS = [
  { id: 1, name: 'JavaScript' },
  { id: 2, name: 'Node.js' },
  { id: 3, name: 'Express.js' },
  { id: 4, name: 'React' },
  { id: 5, name: 'MySQL' },
  { id: 6, name: 'RESTful API' },
  { id: 7, name: 'Git' },
  { id: 8, name: 'HTML/CSS' },
  { id: 9, name: 'TypeScript' },
  { id: 10, name: 'Docker' },
];

const today = () => new Date(new Date().toDateString());
const salaryField = (label) =>
  z.coerce
    .number({ invalid_type_error: `Bắt buộc nhập ${label}` })
    .positive(`${label} phải lớn hơn 0`);

// FR-EMP-04: lương BẮT BUỘC và min ≤ max (acceptance criteria #1). Đơn vị nhập: triệu VND/tháng.
const schema = z
  .object({
    title: z.string().trim().min(5, 'Tiêu đề tối thiểu 5 ký tự'),
    level: z.string().min(1, 'Chọn cấp bậc'),
    workType: z.string().min(1, 'Chọn hình thức làm việc'),
    location: z.string().trim().min(1, 'Chọn địa điểm'),
    salaryMin: salaryField('lương tối thiểu'),
    salaryMax: salaryField('lương tối đa'),
    deadline: z
      .string()
      .min(1, 'Chọn hạn nộp hồ sơ')
      .refine((v) => new Date(v) >= today(), 'Hạn nộp phải từ hôm nay trở đi'),
    description: z.string().trim().min(20, 'Mô tả tối thiểu 20 ký tự'),
    requirements: z.string().trim().min(10, 'Yêu cầu tối thiểu 10 ký tự'),
    requiredSkillIds: z
      .array(z.string())
      .min(1, 'Chọn ít nhất 1 kỹ năng bắt buộc'),
    preferredSkillIds: z.array(z.string()),
  })
  .refine((d) => d.salaryMin <= d.salaryMax, {
    path: ['salaryMax'],
    message: 'Lương tối đa phải ≥ lương tối thiểu',
  });

function SkillGroup({ legend, name, skills, register, error }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-slate-700">{legend}</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {skills.map((s) => (
          <label key={s.id} className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" value={String(s.id)} {...register(name)} /> {s.name}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default function JobFormPage() {
  const { id } = useParams(); // có id = đang sửa
  const isEdit = !!id;
  const navigate = useNavigate();
  const { locations, skills, isLoading: catalogLoading } = useCatalog();
  const job = useQuery({
    queryKey: ['myJob', id],
    queryFn: () => getMyJob(id),
    enabled: isEdit,
  });
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      location: '',
      requiredSkillIds: [],
      preferredSkillIds: [],
    },
  });

  const locationOptions = useMemo(() => {
    const rawList =
      Array.isArray(locations) && locations.length > 0
        ? locations
        : FALLBACK_LOCATIONS;

    const normalized = rawList
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        return String(item?.name ?? item?.label ?? item?.value ?? '').trim();
      })
      .filter(Boolean);

    const uniqueLocations = Array.from(new Set(normalized));
    const currentLocation =
      typeof job.data?.location === 'string' ? job.data.location.trim() : '';

    if (currentLocation && !uniqueLocations.includes(currentLocation)) {
      uniqueLocations.unshift(currentLocation);
    }

    return uniqueLocations.map((loc) => ({ value: loc, label: loc }));
  }, [locations, job.data?.location]);

  const availableSkills = useMemo(() => {
    const base =
      Array.isArray(skills) && skills.length > 0 ? skills : FALLBACK_SKILLS;
    const map = new Map();
    base.forEach((s) => {
      if (s && s.id !== undefined && s.name) {
        map.set(String(s.id), { id: Number(s.id), name: String(s.name) });
      }
    });
    if (Array.isArray(job.data?.skills)) {
      job.data.skills.forEach((s) => {
        if (s && s.id !== undefined && s.name && !map.has(String(s.id))) {
          map.set(String(s.id), { id: Number(s.id), name: String(s.name) });
        }
      });
    }
    return Array.from(map.values());
  }, [skills, job.data?.skills]);

  useEffect(() => {
    if (!job.data) return;
    const j = job.data;
    const jobSkills = Array.isArray(j.skills) ? j.skills : [];
    const requiredIds = jobSkills
      .filter((s) => s.isRequired)
      .map((s) => String(s.id));
    const preferredIds = Array.from(
      new Set([
        ...jobSkills.filter((s) => !s.isRequired).map((s) => String(s.id)),
        ...(Array.isArray(j.preferredSkillIds)
          ? j.preferredSkillIds.map(String)
          : []),
      ])
    );

    reset({
      title: j.title,
      level: j.level,
      workType: j.workType,
      location: j.location ?? '',
      salaryMin: j.salaryMin / 1_000_000,
      salaryMax: j.salaryMax / 1_000_000,
      deadline: j.deadline.slice(0, 10),
      description: j.description,
      requirements: j.requirements,
      requiredSkillIds: requiredIds,
      preferredSkillIds: preferredIds,
    });
  }, [job.data, reset]);

  const mutation = useMutation({
    mutationFn: (v) =>
      saveJob(id, {
        ...v,
        location: v.location.trim(),
        salaryMin: v.salaryMin * 1_000_000,
        salaryMax: v.salaryMax * 1_000_000,
        requiredSkillIds: Array.from(new Set((v.requiredSkillIds || []).map(Number))),
        preferredSkillIds: Array.from(new Set((v.preferredSkillIds || []).map(Number))),
      }),
    onSuccess: () =>
      navigate('/employer/jobs', {
        state: {
          notice:
            'Tin đã được gửi và đang ở trạng thái Chờ duyệt. Consultant sẽ duyệt trước khi hiển thị công khai.',
        },
      }),
    onError: (e) => {
      if (!applyServerErrors(e, setError)) setServerError(e);
    },
  });

  if (catalogLoading || (isEdit && job.isLoading)) return <Spinner />;
  if (isEdit && job.isError) return <ErrorMessage error={job.error} />;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={isEdit ? 'Sửa tin tuyển dụng' : 'Đăng tin tuyển dụng'}
        subtitle="FR-EMP-03, 04, 05"
      />
      <form
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          mutation.mutate(v);
        })}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        noValidate
      >
        <Alert tone="info">
          Tin sau khi gửi sẽ ở trạng thái <b>Chờ duyệt</b>. Mức lương là bắt buộc.
        </Alert>
        <ErrorMessage error={serverError} />
        <Input
          label="Tiêu đề"
          error={errors.title?.message}
          {...register('title')}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Cấp bậc"
            placeholder="Chọn"
            options={JOB_LEVELS}
            error={errors.level?.message}
            {...register('level')}
          />
          <Select
            label="Hình thức"
            placeholder="Chọn"
            options={WORK_TYPES}
            error={errors.workType?.message}
            {...register('workType')}
          />
          <Select
            label="Địa điểm"
            placeholder="Chọn"
            options={locationOptions}
            error={errors.location?.message}
            {...register('location')}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Lương tối thiểu (triệu/tháng)"
            type="number"
            step="0.5"
            min="0"
            error={errors.salaryMin?.message}
            {...register('salaryMin')}
          />
          <Input
            label="Lương tối đa (triệu/tháng)"
            type="number"
            step="0.5"
            min="0"
            error={errors.salaryMax?.message}
            {...register('salaryMax')}
          />
          <Input
            label="Hạn nộp hồ sơ"
            type="date"
            error={errors.deadline?.message}
            {...register('deadline')}
          />
        </div>
        <Textarea
          label="Mô tả công việc"
          rows={5}
          error={errors.description?.message}
          {...register('description')}
        />
        <Textarea
          label="Yêu cầu ứng viên"
          rows={4}
          error={errors.requirements?.message}
          {...register('requirements')}
        />
        <SkillGroup
          legend="Kỹ năng bắt buộc"
          name="requiredSkillIds"
          skills={availableSkills}
          register={register}
          error={errors.requiredSkillIds?.message}
        />
        <SkillGroup
          legend="Kỹ năng ưu tiên"
          name="preferredSkillIds"
          skills={availableSkills}
          register={register}
          error={errors.preferredSkillIds?.message}
        />
        <div className="flex gap-3">
          <Button type="submit" loading={mutation.isPending}>
            {isEdit ? 'Lưu và gửi duyệt lại' : 'Gửi duyệt'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/employer/jobs')}
          >
            Huỷ
          </Button>
        </div>
      </form>
    </div>
  );
}