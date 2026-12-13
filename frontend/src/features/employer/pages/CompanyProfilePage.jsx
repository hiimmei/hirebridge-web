import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { getMyCompany, requestVerification, saveMyCompany } from '@/api/companyApi';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Input from '@/components/ui/Input';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import StatusBadge from '@/components/ui/StatusBadge';
import Textarea from '@/components/ui/Textarea';
import useCatalog from '@/hooks/useCatalog';
import { applyServerErrors } from '@/utils/form';

const SIZES = ['1-10', '11-50', '51-200', '201-500', '500+'].map((s) => ({
  value: s,
  label: `${s} nhân sự`,
}));

// Danh sách ngành dự phòng khi catalog từ API/hook trả về rỗng
const FALLBACK_INDUSTRIES = [
  { id: '1', name: 'Công nghệ thông tin / Phần mềm' },
  { id: '2', name: 'Thương mại điện tử / Bán lẻ' },
  { id: '3', name: 'Tài chính / Ngân hàng / Bảo hiểm' },
  { id: '4', name: 'Giáo dục / Đào tạo' },
  { id: '5', name: 'Sản xuất / Cơ khí / Tự động hóa' },
  { id: '6', name: 'Y tế / Chăm sóc sức khỏe' },
  { id: '7', name: 'Xây dựng / Bất động sản' },
  { id: '8', name: 'Marketing / Truyền thông / Sự kiện' },
  { id: '9', name: 'Logistics / Xuất nhập khẩu' },
  { id: '10', name: 'Khác' },
];

const MAX_LOGO = 5 * 1024 * 1024; // NFR-04
const LOGO_TYPES = ['image/png', 'image/jpeg'];

const companySchema = z.object({
  name: z.string().trim().min(2, 'Nhập tên công ty'),
  industryId: z.string().min(1, 'Chọn ngành'),
  size: z.string().min(1, 'Chọn quy mô'),
  website: z
    .string()
    .url('Website không hợp lệ (bắt đầu bằng https://)')
    .or(z.literal('')),
  address: z.string().trim().min(5, 'Nhập địa chỉ'),
  description: z.string().trim().min(20, 'Mô tả tối thiểu 20 ký tự'),
});

const verifySchema = z.object({
  taxCode: z.string().regex(/^\d{10}(\d{3})?$/, 'Mã số thuế gồm 10 hoặc 13 chữ số'),
  licenseNote: z.string().optional(),
});

export default function CompanyProfilePage() {
  const qc = useQueryClient();
  const catalog = useCatalog();
  const catalogIndustries = Array.isArray(catalog?.industries) ? catalog.industries : [];

  const { data: company, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['myCompany'],
    queryFn: getMyCompany,
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
  const [logoError, setLogoError] = useState('');
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState(null);

  const form = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      industryId: '',
      size: '',
      website: '',
      address: '',
      description: '',
    },
  });

  const verify = useForm({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      taxCode: '',
      licenseNote: '',
    },
  });

  const resetForm = form.reset;
  useEffect(() => {
    if (!company) return;

    const rawIndustryId =
      company.industryId ?? company.industry_id ?? company.industry?.id ?? '';
    const normalizedIndustryId =
      rawIndustryId !== null && rawIndustryId !== undefined
        ? String(rawIndustryId)
        : '';

    resetForm({
      name: company.name ?? '',
      industryId: normalizedIndustryId,
      size: company.size ?? '',
      website: company.website ?? '',
      address: company.address ?? '',
      description: company.description ?? '',
    });
  }, [company, catalogIndustries.length, resetForm]);

  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [logoFile]);

  const industryOptions = useMemo(() => {
    const source = catalogIndustries.length > 0 ? catalogIndustries : FALLBACK_INDUSTRIES;
    const mapped = source.map((item) => ({
      value: String(item.id ?? item.value ?? item.name),
      label: item.name ?? item.label ?? String(item.id),
    }));

    const currentIndustryId = company?.industryId ?? company?.industry_id;
    if (
      currentIndustryId !== undefined &&
      currentIndustryId !== null &&
      String(currentIndustryId).trim() !== '' &&
      !mapped.some((opt) => opt.value === String(currentIndustryId))
    ) {
      mapped.unshift({
        value: String(currentIndustryId),
        label: company?.industryName || company?.industry?.name || `Ngành #${currentIndustryId}`,
      });
    }

    return mapped;
  }, [catalogIndustries, company]);

  const save = useMutation({
    mutationFn: (values) => saveMyCompany(values, logoFile),
    onSuccess: () => {
      setSaved(true);
      setServerError(null);
      qc.invalidateQueries({ queryKey: ['myCompany'] });
    },
    onError: (e) => {
      setSaved(false);
      if (!applyServerErrors(e, form.setError)) setServerError(e);
    },
  });

  const sendVerify = useMutation({
    mutationFn: requestVerification,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['myCompany'] }),
  });

  const onLogo = (e) => {
    const f = e.target.files?.[0];
    setLogoError('');
    if (!f) {
      setLogoFile(null);
      return;
    }
    if (!LOGO_TYPES.includes(f.type)) {
      setLogoError('Chỉ nhận ảnh PNG hoặc JPG');
      return;
    }
    if (f.size > MAX_LOGO) {
      setLogoError('Ảnh tối đa 5 MB');
      return;
    }
    setLogoFile(f);
  };

  if (isLoading) return <Spinner />;
  if (isError) return <ErrorMessage error={error} onRetry={refetch} />;

  const statusValue = company?.verifiedStatus ?? company?.verify_status;

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Hồ sơ công ty"
        subtitle="FR-EMP-01, 02"
        actions={<StatusBadge status={statusValue} />}
      />

      <form
        onSubmit={form.handleSubmit((v) => {
          setSaved(false);
          setServerError(null);
          save.mutate(v);
        })}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        noValidate
      >
        {saved && <Alert tone="success">Đã lưu hồ sơ công ty.</Alert>}
        <ErrorMessage error={serverError} />

        <Input
          label="Tên công ty"
          error={form.formState.errors.name?.message}
          {...form.register('name')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Ngành"
            placeholder="Chọn ngành"
            options={industryOptions}
            error={form.formState.errors.industryId?.message}
            {...form.register('industryId')}
          />
          <Select
            label="Quy mô"
            placeholder="Chọn quy mô"
            options={SIZES}
            error={form.formState.errors.size?.message}
            {...form.register('size')}
          />
        </div>

        <Input
          label="Website"
          placeholder="https://"
          error={form.formState.errors.website?.message}
          {...form.register('website')}
        />

        <Input
          label="Địa chỉ"
          error={form.formState.errors.address?.message}
          {...form.register('address')}
        />

        <Textarea
          label="Mô tả công ty"
          error={form.formState.errors.description?.message}
          {...form.register('description')}
        />

        <div>
          <label
            htmlFor="logo"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Logo (PNG/JPG, tối đa 5 MB)
          </label>
          <input
            id="logo"
            type="file"
            accept="image/png,image/jpeg"
            onChange={onLogo}
            className="text-sm"
          />
          {logoPreviewUrl && (
            <img
              src={logoPreviewUrl}
              alt="Xem trước logo"
              className="mt-2 h-16 w-16 rounded object-cover"
            />
          )}
          {logoError && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {logoError}
            </p>
          )}
        </div>

        <Button type="submit" loading={save.isPending}>
          Lưu hồ sơ
        </Button>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-1 font-semibold">Xác minh công ty</h2>
        <p className="mb-4 text-sm text-slate-500">
          Công ty được xác minh mới đăng tin được. Consultant sẽ kiểm tra thông tin bạn gửi.
        </p>

        {statusValue === 'verified' && (
          <Alert tone="success">Công ty đã được xác minh.</Alert>
        )}

        {statusValue === 'pending' && (
          <Alert tone="info">
            Đã gửi yêu cầu (MST {company?.taxCode}). Vui lòng chờ Consultant duyệt.
          </Alert>
        )}

        {(statusValue === 'unverified' || statusValue === 'rejected') && (
          <form
            onSubmit={verify.handleSubmit((v) => sendVerify.mutate(v))}
            className="space-y-4"
            noValidate
          >
            {statusValue === 'rejected' && (
              <Alert tone="error">
                Yêu cầu trước bị từ chối: {company?.rejectReason}
              </Alert>
            )}
            <ErrorMessage error={sendVerify.error} />
            <Input
              label="Mã số thuế"
              error={verify.formState.errors.taxCode?.message}
              {...verify.register('taxCode')}
            />
            <Textarea
              label="Ghi chú giấy phép kinh doanh (số giấy phép, link tài liệu...)"
              rows={2}
              {...verify.register('licenseNote')}
            />
            <Button type="submit" loading={sendVerify.isPending}>
              Gửi yêu cầu xác minh
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}