export const NAV_BY_ROLE = {
  candidate: [
    { to: '/candidate', label: 'Tổng quan', end: true },
    { to: '/candidate/profile', label: 'Hồ sơ của tôi' },
    { to: '/candidate/assessments', label: 'Đánh giá kỹ năng' },
    { to: '/candidate/applications', label: 'Đơn ứng tuyển' },
    { to: '/candidate/saved', label: 'Việc đã lưu' },
    { to: '/notifications', label: 'Thông báo' },
  ],
  employer: [
    { to: '/employer', label: 'Tổng quan', end: true },
    { to: '/employer/company', label: 'Hồ sơ công ty' },
    { to: '/employer/jobs', label: 'Tin tuyển dụng' },
    { to: '/notifications', label: 'Thông báo' },
  ],
  consultant: [
    { to: '/consultant', label: 'Tổng quan', end: true },
    { to: '/consultant/approvals', label: 'Duyệt công ty & tin' },
    { to: '/consultant/referrals', label: 'Giới thiệu ứng viên' },
    { to: '/notifications', label: 'Thông báo' },
  ],
  admin: [
    { to: '/admin', label: 'Thống kê', end: true },
    { to: '/admin/users', label: 'Người dùng' },
    { to: '/admin/catalog', label: 'Danh mục' },
    { to: '/admin/questions', label: 'Ngân hàng câu hỏi' },
  ],
};
