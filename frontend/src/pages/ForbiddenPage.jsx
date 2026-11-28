import { Link } from 'react-router-dom';
export default function ForbiddenPage() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-4xl font-bold">403</h1>
      <p className="mt-2 text-slate-600">Bạn không có quyền truy cập trang này.</p>
      <Link to="/" className="mt-4 inline-block text-brand-700 underline">Về trang chủ</Link>
    </div>
  );
}
