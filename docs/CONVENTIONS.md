# Quy ước chung
- Tên file React component: PascalCase (`JobCard.jsx`). Hook: `useXxx.js`. Còn lại camelCase.
- Mỗi tính năng nằm trong `frontend/src/features/<module>/`. Không import chéo giữa các feature; thứ gì dùng chung thì đưa vào `components/`, `hooks/`, `utils/`.
- Gọi API qua `src/api/*.js`, KHÔNG gọi axios trực tiếp trong component.
- Form: react-hook-form + zod. Lỗi hiển thị dưới từng field, lỗi chung hiển thị bằng `<ErrorMessage />`.
- Mọi trang lấy dữ liệu phải có 3 trạng thái: loading, error, empty.
- Tiền lương hiển thị bằng `formatSalaryRange()` trong `utils/format.js`.
