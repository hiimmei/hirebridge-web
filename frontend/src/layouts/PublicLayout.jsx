import {USE_MOCK} from '@/mocks/utils';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { HOME_BY_ROLE } from '@/utils/constants';
import Button from '@/components/ui/Button';

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-2">Bỏ qua điều hướng</a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-xl font-bold text-brand-700">HireBridge</Link>
          <nav className="flex flex-wrap items-center gap-3 text-sm">
            <NavLink to="/jobs" className="hover:text-brand-700">Việc làm</NavLink>
            {user ? (
              <>
                <Link to={HOME_BY_ROLE[user.role]} className="hover:text-brand-700">Trang của tôi</Link>
                <Button variant="secondary" onClick={() => { logout(); navigate('/'); }}>Đăng xuất</Button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-brand-700">Đăng nhập</Link>
                <Link to="/register"><Button>Đăng ký</Button></Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <div className="bg-slate-100 px-4 py-2 text-center text-xs text-slate-600">{USE_MOCK ? "DEMO · Dữ liệu lưu trên trình duyệt" : "API thật · Phase 1"}</div><main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        © 2026 HireBridge – Agency tuyển dụng cho sinh viên mới ra trường & junior
      </footer>
    </div>
  );
}
