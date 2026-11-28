const names = ['TechNova', 'Saigon Digital', 'Lotus Software', 'BlueOcean Studio', 'Pixel Forge', 'DataBridge', 'GreenLeaf Edu', 'FinWave', 'CloudNine VN', 'Orbit Commerce'];

// Công ty id=1 là công ty của tài khoản employer@test.com (chưa xác minh để thử luồng xác minh).
export const MOCK_COMPANIES = names.map((name, i) => ({
  id: i + 1,
  name,
  industryId: (i % 5) + 1,
  size: ['1-10', '11-50', '51-200'][i % 3],
  website: `https://example${i + 1}.vn`,
  address: `${i + 1} Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh`,
  description: `${name} là công ty công nghệ trẻ, chuyên tuyển và đào tạo sinh viên mới ra trường, intern và junior.`,
  logoUrl: '',
  verifiedStatus: i === 0 ? 'unverified' : i % 3 === 2 ? 'pending' : 'verified',
  taxCode: i % 3 === 2 ? `03123456${String(i).padStart(2, '0')}` : '',
  rejectReason: '',
  responsiveness: { rate: 60 + i * 4, avgDays: 2 + (i % 5) },
}));
