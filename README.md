# HireBridge

Nền tảng môi giới việc làm (Agency-managed marketplace) – đồ án cuối kỳ Web Application Development.

## Cấu trúc repo
```
hirebridge/
├─ frontend/   React + Vite (Bạn là lead)
├─ backend/    API server (Nhi là lead)
├─ database/   migrations, seeds, ERD (Đức là lead)
├─ docs/       API contract, quy ước, ERD
├─ report/     file report
└─ slides/     file slide
```

## Quy trình Git
- Nhánh chính: `main` (luôn chạy được, KHÔNG push thẳng).
- Nhánh tính năng: `feat/<module>-<tên>` ví dụ `feat/fe-job-list`, `feat/be-auth`, `feat/db-seed`.
- Mỗi PR do lead layer tương ứng review: FE → Bạn, BE → Nhi, DB → Đức.
- Commit message: `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`.

## Chạy dự án
Xem README trong từng thư mục `frontend/`, `backend/`, `database/`.
