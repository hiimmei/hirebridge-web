# Database – HireBridge

Tài liệu quy ước thiết kế cơ sở dữ liệu, hướng dẫn chạy migration/seed và bảng theo dõi tiến độ công việc mảng Database của dự án **HireBridge**.

- **DBMS:** MySQL 8.x (kết nối từ Backend qua `mysql2` + `sequelize`)
- **DB Lead (Quản lý chung & Review PR):** Minh Đức
- **Phối hợp liên tầng:** Nhi (BE Lead), Mai Hương (FE Lead)

---

## Cấu trúc thư mục
```text
database/
├─ schema.sql         # Script SQL khởi tạo database hirebridge_db và 7 bảng Phase 1
├─ seed-data.sql      # Script SQL nạp dữ liệu mẫu (tài khoản mẫu, 10 công ty, 1.000 jobs)
├─ ER-diagram.png     # Sơ đồ thực thể quan hệ (ERD) trực quan xuất từ MySQL Workbench
└─ README.md          # Quy ước đặt tên, hướng dẫn chạy DB & tiến độ task
```
> Sơ đồ ERD lưu tại `docs/ERD.md` và luôn đồng bộ cùng `docs/API_CONTRACT.md` và `backend/docs/swagger.yaml`.

---

## Quy ước thiết kế & đặt tên (Database Conventions)

- **Bảng (Tables):** `snake_case`, tiếng Anh, **số nhiều** (`users`, `candidate_profiles`, `saved_jobs`, `deletion_queues`, `application_histories`).
- **Cột (Columns):** `snake_case`, tiếng Anh, **số ít** (`full_name`, `salary_min`, `is_verified`, `cv_url`).
- **Khóa chính / Khóa ngoại:** PK thống nhất là `id` (`INT`/`BIGINT UNSIGNED AUTO_INCREMENT`); FK theo mẫu `<tên_bảng_số_ít>_id` (`user_id`, `company_id`, `job_id`).
- **Ràng buộc & Index:** `pk_<bảng>`, `fk_<bảng_con>_<bảng_cha>`, `uq_<bảng>_<cột>`, `idx_<bảng>_<cột>`.
- **Boolean & Timestamps:** Cột boolean bắt đầu bằng `is_` / `has_` (`TINYINT(1)`, mặc định `0`); mọi bảng đều có `created_at`, `updated_at` (thêm `deleted_at` nếu hỗ trợ xóa mềm).
- **Trạng thái (ENUM / VARCHAR):** Dùng `UPPER_SNAKE_CASE` thống nhất toàn dự án (`CANDIDATE`, `EMPLOYER`, `CONSULTANT`, `ADMIN`; `PENDING`, `APPROVED`, `REJECTED`; `SUBMITTED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `HIRED`).
- **Charset & Ràng buộc MVP:** Dùng `utf8mb4` / `utf8mb4_unicode_ci`; `jobs` bắt buộc `salary_min <= salary_max` (`NOT NULL`) và trạng thái mặc định `PENDING`; `applications` bắt buộc `rejection_reason` khi chuyển sang `REJECTED`.
```markdown
- **Tên tệp Schema & Seed chuẩn:**
  - `database/schema.sql`: Script khởi tạo toàn bộ bảng, khóa chính/khóa ngoại, ràng buộc và index.
  - `database/seed-data.sql`: Script nạp dữ liệu mẫu chuẩn cho MySQL Workbench / CLI (đồng bộ với các script idempotent trong `backend/src/seeders/*.seeder.js`).
  - Các mở rộng bảng ở giai đoạn sau (nếu có) đặt tại `database/` theo dạng `<STT_3_chữ_số>_<mô_tả>.sql` (VD: `002_add_mvp_tables.sql`).
---

## Hướng dẫn cài đặt & chạy Migration / Seed (Local)

1. **Tạo database trên MySQL:**
   ```sql
   CREATE DATABASE IF NOT EXISTS hirebridge_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
2. **Cấu hình kết nối:** Copy `backend/.env.example` thành `backend/.env` và điền thông tin MySQL local (tuyệt đối không commit `.env`).
3. **Chạy Migration theo thứ tự:**
   ```bash
   mysql -u <user> -p hirebridge_db < database/schema.sql
   ```

## Hướng dẫn cài đặt & chạy Schema / Seed (Local)

1. **Cấu hình kết nối (nếu chạy kèm Backend):** Copy `backend/.env.example` thành `backend/.env` và điền thông tin MySQL local (tuyệt đối không commit `.env`).
2. **Khởi tạo database và 7 bảng Phase 1 (`database/schema.sql`):**
   ```bash
   mysql -u root -p < database/schema.sql

---

## Phase 1: Database Structure Breakdown & Progress

### 1. Core Schema, ERD, Migrations & Seed Governance (Minh Đức — DB Lead)

- [x] Chốt quy ước đặt tên bảng/cột/ENUM, quy tắc đặt tên tệp migration/seed và hướng dẫn chạy MySQL trong `database/README.md` để cả nhóm bám theo thống nhất.
- [x] Thiết kế sơ đồ quan hệ thực thể và đặc tả 7 bảng Phase 1 (`users`, `candidate_profiles`, `companies`, `jobs`, `saved_jobs`, `disputes`, `deletion_queues`) trong `docs/ERD.md`.
- [x] Viết script SQL khởi tạo trong `database/schema.sql` kèm đầy đủ PK/FK, ràng buộc lương bắt buộc (`salary_min <= salary_max`), trạng thái mặc định `PENDING`, và index tìm kiếm trên `jobs` để đảm bảo NFR-01 (< 3s với 1.000 bản ghi).
- [x] Xây dựng bộ dữ liệu mẫu trong `database/seeds/*` và phối hợp đồng bộ với `backend/src/seeders/*` (tài khoản `ADMIN` mặc định + $\ge 1.000$ tin tuyển dụng mẫu phục vụ test phân trang và bộ lọc).
- [ ] Review và phê duyệt toàn bộ PR có chỉnh sửa schema, model Sequelize hoặc data contract từ các thành viên khác trước khi merge vào `main`.

### 2. Backend ORM Integration, Validation & Query Sync (Nhi — BE Lead)

- [x] Thiết lập kết nối Sequelize tới MySQL (`backend/src/config/db.config.js`) và cấu hình biến môi trường chuẩn trong `backend/.env.example`.
- [ ] Đối chiếu và đồng bộ quan hệ (associations `hasMany`/`belongsTo`), tên cột `snake_case` và giá trị `ENUM` giữa `backend/src/models/*` với `docs/ERD.md` và `database/migrations/*` (đảm bảo model không tự tạo cột lệch schema SQL).
- [ ] Đồng bộ luồng băm mật khẩu `bcryptjs` và cấu trúc dữ liệu giữa `backend/src/seeders/*` (`npm run seed`) với `database/seeds/*` để chạy lại nhiều lần không trùng khóa.
- [ ] Xác minh các quy tắc ràng buộc dữ liệu ở tầng validator/service (`validate.middleware.js`, `auth.service.js`, `admin.service.js`) khớp với constraint dưới MySQL và cập nhật kiểu dữ liệu tương ứng trong `backend/docs/swagger.yaml`.

### 3. Frontend Data Contract, Mocks & Form Constraint Alignment (Mai Hương — FE Lead)

- [ ] Đối chiếu tên trường dữ liệu và giá trị `ENUM` trong `frontend/src/mocks/*` (`catalog.js`, `companies.js`, `jobs.js`, `db.js`) và `frontend/src/utils/constants.js` với `docs/ERD.md` và `database/README.md`, báo lại ngay các trường bị lệch tên.
- [ ] Kiểm tra cấu trúc dữ liệu trả về cho các màn hình Phase 1 (`home.*` phân trang 10 job/trang chỉ lấy job `APPROVED`, chi tiết job/công ty, hồ sơ cơ bản `candidate.*`) khớp hoàn toàn với schema `jobs`, `companies`, `candidate_profiles`.
- [ ] Đồng bộ quy tắc kiểm tra form (`zod` theo `docs/CONVENTIONS.md`) với ràng buộc DB (độ dài chuỗi, bắt buộc khoảng lương hợp lệ `salary_min <= salary_max`, trường bắt buộc của hồ sơ) để chặn dữ liệu lỗi ngay từ client.

---

## Phase 2: Full MVP Schema Expansion (Matching, SLA, Assessment & Communication)

### 1. MVP Schema Design, Migrations & SLA Optimization (Minh Đức — DB Lead)

- [ ] Mở rộng `docs/ERD.md` và viết `database/migrations/002_add_mvp_tables.sql` bổ sung nhóm bảng MVP còn thiếu: `skills`, `candidate_skills`, `projects`, `employer_members`, `job_skills`, `applications`, `application_histories`, `assessments`, `questions`, `assessment_results`, `referrals`, `notifications`, `messages`.
- [ ] Bổ sung ràng buộc nghiệp vụ cho `applications` (pipeline 7 trạng thái, bắt buộc `rejection_reason` khi `REJECTED`, cột `last_status_change` theo dõi Response SLA 7 ngày) và cột `responsiveness_score` cho `companies`.
- [ ] Viết `database/seeds/002_seed_skills_and_questions.sql` tạo dữ liệu danh mục kỹ năng và ngân hàng câu hỏi cho Skill Assessment.

### 2. Matching, Assessment & SLA Backend Queries (Nhi — BE Lead)

- [ ] Triển khai model Sequelize tương ứng cho các bảng Phase 2 trong `backend/src/models/*` theo đúng thiết kế trong `docs/ERD.md`.
- [ ] Hiện thực hóa các truy vấn nghiệp vụ: tính Match Score có trọng số (kỹ năng khớp/verified, kinh nghiệm, lương, địa điểm), kiểm tra bắt buộc lý do từ chối khi cập nhật đơn và cron job đánh dấu đơn quá hạn Response SLA 7 ngày.

### 3. MVP UI Fields & Contract Verification (Mai Hương — FE Lead)

- [ ] Rà soát `docs/API_CONTRACT.md` với DB Lead cho các tính năng Phase 2 (Skill Gap, huy hiệu `is_verified`, timeline ứng tuyển + lý do từ chối, điểm `responsiveness_score`, shortlist referral) để đảm bảo DB lưu đủ trường FE cần hiển thị.
- [ ] Cập nhật `zod` validation và constants trạng thái pipeline ứng tuyển trên Frontend khớp với `ENUM` mới ở Phase 2.

---

## Quy trình Git & Review (Database)
- Không push trực tiếp lên `main`; tạo nhánh theo mẫu `feat/db-<tên-task>` (hoặc `feat/be-...` / `feat/fe-...` cho task phối hợp).
- Không sửa trực tiếp file migration đã merge vào `main`; mọi thay đổi bảng/cột mới phải tạo file migration tăng số thứ tự tiếp theo.
- Mọi PR có chỉnh sửa trong `database/`, `docs/ERD.md` hoặc cấu trúc bảng trong `backend/src/models/*` bắt buộc gắn **Minh Đức (DB Lead)** review trước khi merge.