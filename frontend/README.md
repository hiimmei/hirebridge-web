# HireBridge – Frontend

Stack: React 18 + Vite + Tailwind CSS v4 + React Router v6 + TanStack Query + axios + react-hook-form + zod.

## Chạy
```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```
Mặc định `VITE_USE_MOCK=true` nên chạy được không cần backend.
Đăng nhập thử bằng email bắt đầu bằng vai trò, mật khẩu bất kỳ (≥ 6 ký tự):
`candidate@test.com`, `employer@test.com`, `consultant@test.com`, `admin@test.com`.

Khi backend sẵn sàng: đặt `VITE_USE_MOCK=false` trong `.env`.

## Cấu trúc
```
src/
├─ api/          axios client + file gọi API theo module (có nhánh mock)
├─ auth/         AuthContext, ProtectedRoute, roles
├─ app/          router, providers
├─ components/ui UI dùng chung (Button, Input, Pagination, ...)
├─ config/       navigation theo vai trò
├─ features/     mỗi module một thư mục (pages, components, hooks)
├─ hooks/        hook dùng chung
├─ layouts/      PublicLayout, DashboardLayout
├─ mocks/        dữ liệu giả
├─ pages/        trang chung (403, 404)
└─ utils/        format, constants
```

## Ai làm feature nào
| Thư mục `features/` | Người |
|---|---|
| `jobs`, `employer`, `consultant` | Bạn (Module A) |
| `applications`, `notifications` | Nhi (Module B) |
| `candidate`, `assessment`, `admin` | Đức (Module C) |
| `auth`, `components/ui`, `layouts`, `api/client.js` | Bạn (nền tảng chung) |

Xem `docs/CONVENTIONS.md` ở thư mục gốc repo.

## Đã làm sẵn (Module A, chạy với mock)
- Auth: Login, Register (form mẫu: zod + react-hook-form + lỗi server)
- Home, danh sách job (lọc, tìm kiếm, sắp xếp, phân trang, trạng thái trên URL), chi tiết job, trang công ty
- Employer: hồ sơ công ty + xác minh, đăng/sửa tin (lương bắt buộc), danh sách tin và đóng tin
- Consultant: dashboard, duyệt/từ chối công ty và tin (từ chối bắt buộc lý do)
- Dữ liệu mock lưu ở localStorage (key `hb_mock_db_v1`). Xoá key này để reset.

## Quy trình thử nhanh (mock)
1. `employer@test.com` → Hồ sơ công ty → gửi xác minh
2. `consultant@test.com` → Duyệt công ty
3. `employer@test.com` → Đăng tin (thử bỏ trống lương, nhập min > max) → tin ở trạng thái Chờ duyệt
4. `consultant@test.com` → Duyệt tin
5. Vào `/jobs` (không cần đăng nhập) → thấy tin vừa đăng
