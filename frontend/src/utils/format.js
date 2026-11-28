export function formatSalary(n) {
  if (n == null) return '';
  return new Intl.NumberFormat('vi-VN').format(n);
}

/** Lương luôn hiển thị (yêu cầu bắt buộc của HireBridge). VND -> "8 – 14 triệu/tháng". */
export function formatSalaryRange(min, max) {
  if (min == null || max == null) return 'Chưa cập nhật';
  const m = (v) => (v / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  return `${m(min)} – ${m(max)} triệu/tháng`;
}

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('vi-VN');
}

/** Lấy nhãn tiếng Việt từ danh sách {value,label}. */
export function labelOf(list, value) {
  return list.find((i) => i.value === value)?.label || value;
}
