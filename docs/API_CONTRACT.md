# API Contract (nháp – cả nhóm chốt trong buổi họp 28/11)

Base URL: `http://localhost:4000/api`

## 1. Format response chung
Thành công:
```json
{ "success": true, "data": { }, "message": "OK" }
```
Danh sách có phân trang:
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": { "page": 1, "pageSize": 10, "totalItems": 1000, "totalPages": 100 }
  }
}
```
Lỗi:
```json
{ "success": false, "message": "Mô tả lỗi", "errors": { "salaryMin": "Lương tối thiểu phải ≤ lương tối đa" } }
```
Mã HTTP: 200/201 OK · 400 validate · 401 chưa đăng nhập · 403 sai vai trò · 404 không thấy · 500 lỗi server.

## 2. Xác thực
Header: `Authorization: Bearer <token>`. Role: `candidate | employer | consultant | admin`.

| Method | Path | Mô tả | Role |
|---|---|---|---|
| POST | /auth/register | { email, password, fullName, role } | public |
| POST | /auth/login | { email, password } → { token, user } | public |
| GET | /auth/me | user hiện tại | any |

`user` = `{ id, email, fullName, role, status }`

## 3. Module A: Job, Company, Consultant duyệt
| Method | Path | Role | Mô tả |
|---|---|---|---|
| GET | /catalog | public | { locations[], industries[{id,name}], skills[{id,name}] } |
| GET | /jobs | public | query: page, pageSize, keyword, location, level, workType, industryId, skillId, salaryMin (triệu), sort (newest/salary_desc), companyId. Chỉ trả job status = approved |
| GET | /jobs/:id | public | chi tiết job kèm company, skills (+ matchScore nếu là candidate) |
| GET | /companies/:id | public | trang công ty kèm responsiveness {rate, avgDays} |
| GET | /employer/company | employer | công ty của tôi |
| PUT | /employer/company | employer | multipart: name, industryId, size, website, address, description, logo |
| POST | /employer/company/verification | employer | { taxCode, licenseNote } → verifiedStatus = pending |
| GET | /employer/jobs | employer | tin của công ty tôi (mọi trạng thái) |
| GET | /employer/jobs/:id | employer | chi tiết để sửa |
| POST | /employer/jobs | employer | tạo, status = pending. Lương bắt buộc, salaryMin ≤ salaryMax (400 + errors nếu sai) |
| PUT | /employer/jobs/:id | employer | sửa, status về pending |
| PATCH | /employer/jobs/:id/close | employer | đóng tin |
| GET | /consultant/pending | consultant | { companies[], jobs[] } chờ duyệt |
| PATCH | /consultant/jobs/:id/review | consultant | { decision: approve/reject, reason } reason bắt buộc khi reject |
| PATCH | /consultant/companies/:id/review | consultant | như trên |

Job: `{ id, title, description, requirements, level, workType, location, industryId, salaryMin, salaryMax (VND), status, rejectReason, deadline, createdAt, company:{id,name,verified,responsiveness}, skills:[{id,name,isRequired}] }`
Company: `{ id, name, industryId, size, website, address, description, logoUrl, verifiedStatus (unverified|pending|verified|rejected), rejectReason, taxCode, responsiveness:{rate,avgDays} }`
Lương lưu bằng VND (số nguyên). Level: intern|fresher|junior. Lỗi 400 trả `errors` theo tên field để FE gắn vào form.

## 4. Application & Matching (Module B)
(Nhi điền: endpoint ứng tuyển, đổi trạng thái, lý do từ chối, match score, notification)

## 5. Candidate, Assessment, Admin (Module C)
(Đức điền: profile, upload, assessment, admin catalog/users/questions)

## 6. Quy ước đặt tên
- JSON dùng camelCase. Enum dùng chữ thường: `onsite | remote | hybrid`, `pending | approved | rejected | closed`.
- Ngày giờ ISO 8601.
