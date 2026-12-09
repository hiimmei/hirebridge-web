import { USE_MOCK } from '@/mocks/utils';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { HOME_BY_ROLE } from '@/utils/constants';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ErrorMessage from '@/components/ui/ErrorMessage';

// MẪU CHUẨN cho mọi form: zod schema + react-hook-form + lỗi từng field + lỗi chung.
const schema = z.object({
  email: z.string().min(1, 'Vui lòng nhập email').email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const user = await login(values);
      navigate(location.state?.from || HOME_BY_ROLE[user.role], { replace: true });
    } catch (e) {
      setServerError(e);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-semibold">Đăng nhập</h1>
      <p className="mb-5 text-sm text-slate-500">{USE_MOCK ? "Mock: dùng candidate@test.com / employer@test.com / consultant@test.com / admin@test.com" : "Login API chưa có trong backend được cung cấp."}</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <ErrorMessage error={serverError} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <Input label="Mật khẩu" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
        <Button type="submit" loading={isSubmitting} className="w-full">Đăng nhập</Button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-brand-700 underline">Quên mật khẩu?</Link>
        <Link to="/register" className="text-brand-700 underline">Tạo tài khoản</Link>
      </div>
    </div>
  );
}
