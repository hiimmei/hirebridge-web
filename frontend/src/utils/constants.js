export const ROLES = {
  CANDIDATE: 'candidate',
  EMPLOYER: 'employer',
  CONSULTANT: 'consultant',
  ADMIN: 'admin',
};

export const HOME_BY_ROLE = {
  candidate: '/candidate',
  employer: '/employer',
  consultant: '/consultant',
  admin: '/admin',
};

export const WORK_TYPES = [
  { value: 'onsite', label: 'Tại văn phòng' },
  { value: 'remote', label: 'Từ xa' },
  { value: 'hybrid', label: 'Hybrid' },
];

export const JOB_LEVELS = [
  { value: 'intern', label: 'Thực tập sinh' },
  { value: 'fresher', label: 'Fresher' },
  { value: 'junior', label: 'Junior' },
];

export const APPLICATION_STATUSES = [
  { value: 'submitted', label: 'Đã nộp' },
  { value: 'under_review', label: 'Đang xem xét' },
  { value: 'shortlisted', label: 'Vào danh sách rút gọn' },
  { value: 'interview', label: 'Phỏng vấn' },
  { value: 'offer', label: 'Offer' },
  { value: 'hired', label: 'Đã tuyển' },
  { value: 'rejected', label: 'Từ chối' },
];

export const TOKEN_KEY = 'hb_token';
export const USER_KEY = 'hb_user';
