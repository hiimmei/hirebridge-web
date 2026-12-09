import client from './client';
import { normalizeJob } from './homeAdapter';
import { USE_MOCK, mockDelay } from '@/mocks/utils';
import { getDb, fail } from '@/mocks/db';

export function enrichJob(job) {
  const c = getDb().companies.find((x) => x.id === job.companyId);
  return { ...job, company: c ? { id: c.id, name: c.name, verified: c.verifiedStatus === 'verified', responsiveness: c.responsiveness } : null };
}

/**
 * params: { page, pageSize, keyword, location, level, workType, industryId, skillId,
 *           salaryMin (triệu VND), sort: 'newest' | 'salary_desc', companyId }
 */
export async function listJobs(params = {}) {
  const { page = 1, pageSize = 10, keyword = '', location = '', level = '', workType = '', industryId = '', skillId = '', salaryMin = '', salaryMax = '', sort = 'newest', companyId = '' } = params;
  if (USE_MOCK) {
    await mockDelay();
    let items = getDb().jobs.filter(
      (j) =>
        j.status === 'approved' &&
        (!keyword || j.title.toLowerCase().includes(keyword.toLowerCase())) &&
        (!location || j.location === location) &&
        (!level || j.level === level) &&
        (!workType || j.workType === workType) &&
        (!industryId || String(j.industryId) === String(industryId)) &&
        (!skillId || j.skills.some((s) => String(s.id) === String(skillId))) &&
        (!salaryMin || j.salaryMax >= Number(salaryMin) * 1_000_000) &&
        (!salaryMax || j.salaryMin <= Number(salaryMax) * 1_000_000) &&
        (!companyId || String(j.companyId) === String(companyId))
    );
    items = [...items].sort((a, b) => (sort === 'salary_desc' ? b.salaryMax - a.salaryMax : new Date(b.createdAt) - new Date(a.createdAt)));
    const totalItems = items.length;
    const paged = items.slice((page - 1) * pageSize, page * pageSize).map(enrichJob);
    return { items: paged, pagination: { page, pageSize, totalItems, totalPages: Math.max(1, Math.ceil(totalItems / pageSize)) } };
  }
  const res = await client.get('/home/jobs', { params: { page, pageSize } });
  return {...res.data.data, items: res.data.data.items.map(normalizeJob)};
}

export async function getJob(id) {
  if (USE_MOCK) {
    await mockDelay();
    const job = getDb().jobs.find((j) => String(j.id) === String(id) && j.status === 'approved');
    if (!job) fail(404, 'Không tìm thấy tin tuyển dụng');
    return enrichJob(job);
  }
  const res = await client.get(`/home/jobs/${id}`);
  return normalizeJob(res.data.data);
}
