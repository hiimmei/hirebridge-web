import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { HOME_BY_ROLE } from '@/utils/constants';
import { applyServerErrors } from '@/utils/form';
import Button from '@/components/ui/Button';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Input from '@/components/ui/Input';

const schema = z
  .object({
    fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên'),
    email: z.string().min(1, 'Vui lòng nhập email').email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu'),
    role: z.enum(['candidate', 'employer']),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Mật khẩu nhập lại không khớp' });

const ROLE_OPTIONS = [
  { value: 'candidate', label: 'Tôi là ứng viên', desc: 'Tìm việc, làm bài đánh giá kỹ năng' },
  { value: 'employer', label: 'Tôi là nhà tuyển dụng', desc: 'Đăng tin, nhận shortlist đã sàng lọc' },
];

export default function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: 'candidate' } });

  const onSubmit = async ({ confirmPassword, ...values }) => {
    setServerError(null);
    try {
      const user = await signUp(values);
      navigate(HOME_BY_ROLE[user.role], { replace: true });
    } catch (e) {
      if (!applyServerErrors(e, setError)) setServerError(e);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-5 text-2xl font-semibold">Tạo tài khoản</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ErrorMessage error={serverError} />
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Bạn là ai?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ROLE_OPTIONS.map((o) => (
              <label key={o.value} className="cursor-pointer rounded-lg border border-slate-300 p-3 text-sm has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
                <input type="radio" value={o.value} className="mr-2" {...register('role')} />
                <span className="font-medium">{o.label}</span>
                <span className="mt-1 block text-xs text-slate-500">{o.desc}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Input label="Họ và tên" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Mật khẩu" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
        <Input label="Nhập lại mật khẩu" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <Button type="submit" loading={isSubmitting} className="w-full">Đăng ký</Button>
      </form>
      <p className="mt-4 text-center text-sm">
        Đã có tài khoản? <Link to="/login" className="text-brand-700 underline">Đăng nhập</Link>
      </p>
    </div>
  );
}
