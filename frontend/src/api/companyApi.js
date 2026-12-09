import client from './client';
import { normalizeCompany, normalizeJob } from './homeAdapter';
import { USE_MOCK, mockDelay } from '@/mocks/utils';
import { getDb, saveDb, fail, MY_COMPANY_ID } from '@/mocks/db';

const findCompany = (id) => getDb().companies.find((c) => String(c.id) === String(id));

export async function getCompany(id) {
  if (USE_MOCK) {
    await mockDelay();
    return findCompany(id) || fail(404, 'Không tìm thấy công ty');
  }
  const c = (await client.get(`/home/companies/${id}`)).data.data;
  return {...normalizeCompany(c), jobs: (c.jobs || []).map(j => normalizeJob({...j, company:c}))};
}

export async function getMyCompany() {
  if (USE_MOCK) {
    await mockDelay();
    return findCompany(MY_COMPANY_ID);
  }
  return (await client.get('/employer/company')).data.data;
}

/** values: { name, industryId, size, website, address, description }, logoFile: File | null */
export async function saveMyCompany(values, logoFile) {
  if (USE_MOCK) {
    await mockDelay();
    Object.assign(findCompany(MY_COMPANY_ID), { ...values, industryId: Number(values.industryId) });
    saveDb();
    return findCompany(MY_COMPANY_ID);
  }
  const body = new FormData();
  Object.entries(values).forEach(([k, v]) => body.append(k, v));
  if (logoFile) body.append('logo', logoFile);
  return (await client.put('/employer/company', body)).data.data;
}

/** FR-EMP-02: gửi yêu cầu xác minh { taxCode, licenseNote } */
export async function requestVerification(values) {
  if (USE_MOCK) {
    await mockDelay();
    Object.assign(findCompany(MY_COMPANY_ID), { verifiedStatus: 'pending', taxCode: values.taxCode, rejectReason: '' });
    saveDb();
    return findCompany(MY_COMPANY_ID);
  }
  return (await client.post('/employer/company/verification', values)).data.data;
}
