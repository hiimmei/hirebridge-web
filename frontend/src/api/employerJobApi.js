import client from './client';
import { USE_MOCK, mockDelay } from '@/mocks/utils';
import { getDb, saveDb, fail, MY_COMPANY_ID } from '@/mocks/db';
import { SKILLS } from '@/mocks/catalog';

// Mock mô phỏng validate phía server để FE xử lý lỗi 400 (FR-EMP-04: lương bắt buộc, min ≤ max)
function validate(v) {
  const errors = {};
  if (!v.title || v.title.trim().length < 5) errors.title = 'Tiêu đề tối thiểu 5 ký tự';
  if (!(v.salaryMin > 0) || !(v.salaryMax > 0)) errors.salaryMin = 'Bắt buộc nhập khoảng lương';
  else if (v.salaryMin > v.salaryMax) errors.salaryMax = 'Lương tối đa phải ≥ lương tối thiểu';
  if (Object.keys(errors).length) fail(400, 'Dữ liệu không hợp lệ', errors);
}

export async function listMyJobs() {
  if (USE_MOCK) {
    await mockDelay();
    return getDb().jobs.filter((j) => j.companyId === MY_COMPANY_ID).sort((a, b) => b.id - a.id);
  }
  return (await client.get('/employer/jobs')).data.data;
}

export async function getMyJob(id) {
  if (USE_MOCK) {
    await mockDelay();
    return getDb().jobs.find((j) => String(j.id) === String(id) && j.companyId === MY_COMPANY_ID) || fail(404, 'Không tìm thấy tin');
  }
  return (await client.get(`/employer/jobs/${id}`)).data.data;
}

/**
 * values: { title, description, requirements, level, workType, location,
 *           salaryMin, salaryMax (VND), deadline, requiredSkillIds[], preferredSkillIds[] }
 * Tạo mới hoặc sửa -> status luôn về 'pending' chờ Consultant duyệt (FR-EMP-05).
 */
export async function saveJob(id, values) {
  if (USE_MOCK) {
    await mockDelay();
    validate(values);
    const db = getDb();
    const skills = [
      ...values.requiredSkillIds.map((sid) => ({ ...SKILLS.find((s) => s.id === sid), isRequired: true })),
      ...values.preferredSkillIds.map((sid) => ({ ...SKILLS.find((s) => s.id === sid), isRequired: false })),
    ];
    const { requiredSkillIds, preferredSkillIds, ...rest } = values;
    if (id) {
      const job = db.jobs.find((j) => String(j.id) === String(id));
      Object.assign(job, rest, { skills, status: 'pending', rejectReason: '' });
      saveDb();
      return job;
    }
    const job = { ...rest, id: Math.max(...db.jobs.map((j) => j.id)) + 1, skills, status: 'pending', rejectReason: '', createdAt: new Date().toISOString(), companyId: MY_COMPANY_ID, industryId: 1 };
    db.jobs.unshift(job);
    saveDb();
    return job;
  }
  const res = id ? await client.put(`/employer/jobs/${id}`, values) : await client.post('/employer/jobs', values);
  return res.data.data;
}

export async function closeJob(id) {
  if (USE_MOCK) {
    await mockDelay(200);
    getDb().jobs.find((j) => j.id === id).status = 'closed';
    saveDb();
    return true;
  }
  await client.patch(`/employer/jobs/${id}/close`);
  return true;
}
