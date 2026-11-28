import Badge from './Badge';

const MAP = {
  pending: ['yellow', 'Chờ duyệt'],
  approved: ['green', 'Đã duyệt'],
  rejected: ['red', 'Bị từ chối'],
  closed: ['gray', 'Đã đóng'],
  verified: ['green', 'Đã xác minh'],
  unverified: ['gray', 'Chưa xác minh'],
};

/** Dùng cho trạng thái tin tuyển dụng và trạng thái xác minh công ty. */
export default function StatusBadge({ status }) {
  const [tone, label] = MAP[status] || ['gray', status];
  return <Badge tone={tone}>{label}</Badge>;
}
