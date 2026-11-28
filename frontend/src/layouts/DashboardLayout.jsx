import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { NAV_BY_ROLE } from '@/config/navigation';
import Button from '@/components/ui/Button';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = NAV_BY_ROLE[user.role] || [];

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-4 md:block">
          <Link to="/" className="text-xl font-bold text-brand-700">HireBridge</Link>
          <p className="text-xs capitalize text-slate-500 md:mt-1">{user.role}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:block md:space-y-1 md:pb-0" aria-label="Điều hướng chính">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                `block whitespace-nowrap rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-700 hover:bg-slate-100'}`
              }
            >
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden p-4 md:block">
          <p className="mb-2 truncate text-xs text-slate-500">{user.email}</p>
          <Button variant="secondary" className="w-full" onClick={() => { logout(); navigate('/'); }}>Đăng xuất</Button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
