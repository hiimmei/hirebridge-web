import { useEffect, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import client from '@/api/client';
import { useAuth } from '@/auth/AuthContext';

const ROLE_OPTIONS = [
  { value: '', label: 'Tất cả vai trò' },
  { value: 'CANDIDATE', label: 'Candidate' },
  { value: 'EMPLOYER', label: 'Employer' },
  { value: 'CONSULTANT', label: 'Consultant' },
  { value: 'ADMIN', label: 'Admin' },
];

const ROLE_BADGE = {
  ADMIN: 'bg-purple-100 text-purple-700',
  CONSULTANT: 'bg-blue-100 text-blue-700',
  EMPLOYER: 'bg-amber-100 text-amber-700',
  CANDIDATE: 'bg-emerald-100 text-emerald-700',
};

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();

  // Danh sách & lọc/phân trang
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form tạo tài khoản Consultant
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newConsultant, setNewConsultant] = useState({
    full_name: '',
    email: '',
    password: '',
  });

  // Trạng thái đang cập nhật user
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async (targetPage = page, targetRole = roleFilter) => {
    try {
      setLoading(true);
      setError('');
      const params = { page: targetPage, limit: 10 };
      if (targetRole) params.role = targetRole;

      const res = await client.get('/admin/users', { params });
      const data = res.data?.data || {};
      setUsers(Array.isArray(data.users) ? data.users : []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh sách người dùng.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page, roleFilter);
  }, [page, roleFilter]);

  const handleCreateConsultant = async (e) => {
    e.preventDefault();
    if (!newConsultant.full_name.trim() || !newConsultant.email.trim() || !newConsultant.password) {
      setError('Vui lòng nhập đầy đủ họ tên, email và mật khẩu cho Consultant.');
      return;
    }

    try {
      setCreating(true);
      setError('');
      setSuccessMsg('');
      await client.post('/admin/consultants', {
        full_name: newConsultant.full_name.trim(),
        email: newConsultant.email.trim(),
        password: newConsultant.password,
      });

      setNewConsultant({ full_name: '', email: '', password: '' });
      setShowCreateForm(false);
      setSuccessMsg('Đã tạo tài khoản Consultant thành công.');
      setPage(1);
      await fetchUsers(1, roleFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo tài khoản Consultant thất bại.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (targetUser) => {
    try {
      setUpdatingId(targetUser.id);
      setError('');
      setSuccessMsg('');
      const nextStatus = !Boolean(targetUser.is_active);
      await client.patch(`/admin/users/${targetUser.id}`, { is_active: nextStatus });

      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, is_active: nextStatus } : u))
      );
      setSuccessMsg(
        nextStatus
          ? `Đã mở khóa tài khoản ${targetUser.email}.`
          : `Đã khóa tài khoản ${targetUser.email}.`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật trạng thái tài khoản.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleChangeRole = async (targetUser, newRole) => {
    if (targetUser.role === newRole) return;
    try {
      setUpdatingId(targetUser.id);
      setError('');
      setSuccessMsg('');
      await client.patch(`/admin/users/${targetUser.id}`, { role: newRole });

      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: newRole } : u))
      );
      setSuccessMsg(`Đã đổi vai trò của ${targetUser.email} thành ${newRole}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đổi vai trò người dùng.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageHeader title="Quản lý người dùng" subtitle="FR-ADM-01" />
        <button
          type="button"
          onClick={() => {
            setShowCreateForm((prev) => !prev);
            setError('');
            setSuccessMsg('');
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {showCreateForm ? 'Đóng form' : '+ Tạo tài khoản Consultant'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      {/* Form tạo tài khoản Consultant */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateConsultant}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Cấp tài khoản nhân viên kiểm duyệt (Consultant)
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Họ và tên</label>
              <input
                type="text"
                required
                placeholder="Nguyễn Văn A"
                value={newConsultant.full_name}
                onChange={(e) =>
                  setNewConsultant((prev) => ({ ...prev, full_name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
              <input
                type="email"
                required
                placeholder="consultant2@hirebridge.vn"
                value={newConsultant.email}
                onChange={(e) =>
                  setNewConsultant((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Mật khẩu</label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Tối thiểu 6 ký tự"
                value={newConsultant.password}
                onChange={(e) =>
                  setNewConsultant((prev) => ({ ...prev, password: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {creating ? 'Đang tạo...' : 'Tạo Consultant'}
            </button>
          </div>
        </form>
      )}

      {/* Thanh lọc theo vai trò */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <label htmlFor="roleFilter" className="text-sm font-medium text-slate-700">
            Lọc vai trò:
          </label>
          <select
            id="roleFilter"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-slate-500">
          Tổng cộng: <strong>{pagination.total}</strong> tài khoản
        </span>
      </div>

      {/* Bảng danh sách người dùng */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Họ và tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Đang tải danh sách người dùng...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Không có người dùng nào phù hợp.
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = Number(u.id) === Number(currentUser?.id);
                const isActive = Boolean(u.is_active);
                const busy = updatingId === u.id;

                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">#{u.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {u.full_name || '—'}
                      {isSelf && (
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          Bạn
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <select
                        disabled={busy || isSelf}
                        value={u.role}
                        onChange={(e) => handleChangeRole(u, e.target.value)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          ROLE_BADGE[u.role] || 'bg-slate-100 text-slate-700'
                        } disabled:opacity-60`}
                      >
                        <option value="CANDIDATE">CANDIDATE</option>
                        <option value="EMPLOYER">EMPLOYER</option>
                        <option value="CONSULTANT">CONSULTANT</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {isActive ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={busy || isSelf}
                        onClick={() => handleToggleActive(u)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          isActive
                            ? 'border border-red-200 text-red-600 hover:bg-red-50'
                            : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        {busy ? 'Đang lưu...' : isActive ? 'Khóa tài khoản' : 'Mở khóa'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>
            Trang {pagination.page} / {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}