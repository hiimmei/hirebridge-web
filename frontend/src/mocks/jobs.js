import { SKILLS, LOCATIONS } from './catalog';

const titles = ['Frontend Developer', 'Backend Developer', 'QA Engineer', 'Data Analyst', 'UI/UX Designer', 'Digital Marketing Executive'];
const levels = ['intern', 'fresher', 'junior'];
const workTypes = ['onsite', 'remote', 'hybrid'];

export const MOCK_JOBS = Array.from({ length: 120 }, (_, i) => {
  const base = 8 + (i % 8) * 2;
  const companyId = (i % 10) + 1;
  return {
    id: i + 1,
    title: `${titles[i % titles.length]}${i % 3 === 0 ? ' (Intern)' : ''}`,
    description: 'Tham gia phát triển sản phẩm cùng đội ngũ, được mentor kèm cặp 1-1.\nLàm việc theo quy trình Agile, review code hằng tuần.',
    requirements: 'Nắm vững kiến thức nền tảng, có dự án cá nhân hoặc đồ án.\nTinh thần học hỏi, giao tiếp tốt.',
    level: levels[i % 3],
    workType: workTypes[i % 3],
    location: LOCATIONS[i % 3],
    industryId: ((companyId - 1) % 5) + 1,
    salaryMin: base * 1_000_000,
    salaryMax: (base + 6) * 1_000_000,
    status: i % 15 === 7 ? 'pending' : 'approved', // một số tin pending để Consultant có việc để duyệt
    rejectReason: '',
    deadline: '2026-12-31',
    createdAt: new Date(2026, 10, 28 - (i % 25)).toISOString(),
    companyId,
    skills: [0, 1, 2].map((k) => ({ ...SKILLS[(i + k * 3) % SKILLS.length], isRequired: k < 2 })),
  };
});
