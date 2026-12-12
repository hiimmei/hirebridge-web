import client from './client';
import { USE_MOCK, mockDelay } from '@/mocks/utils';
import { getDb, saveDb, fail } from '@/mocks/db';

/** -> { companies: [...], jobs: [...] } đang chờ duyệt */
export async function listPending() {
  if (USE_MOCK) {
    await mockDelay();
    const db = getDb();
    return {
      companies: db.companies.filter((c) => c.verifiedStatus === 'pending'),
      jobs: db.jobs
        .filter((j) => j.status === 'pending')
        .map((j) => ({
          ...j,
          companyName: db.companies.find((c) => c.id === j.companyId)?.name,
        })),
    };
  }
  const res = await client.get('/moderation/pending');
  return res.data?.data ?? res.data;
}

/** type: 'company' | 'job'; decision: 'approve' | 'reject'; reason bắt buộc khi reject (FR-CON-01) */
export async function review({ type, id, decision, reason = '' }) {
  if (USE_MOCK) {
    await mockDelay(300);
    if (decision === 'reject' && reason.trim().length < 10) {
      fail(400, 'Cần nhập lý do từ chối', { reason: 'Lý do tối thiểu 10 ký tự' });
    }
    const db = getDb();
    if (type === 'company') {
      const c = db.companies.find((x) => x.id === id);
      c.verifiedStatus = decision === 'approve' ? 'verified' : 'rejected';
      c.rejectReason = decision === 'reject' ? reason : '';
    } else {
      const j = db.jobs.find((x) => x.id === id);
      j.status = decision === 'approve' ? 'approved' : 'rejected';
      j.rejectReason = decision === 'reject' ? reason : '';
    }
    saveDb();
    return true;
  }

  const normalizedStatus =
    decision === 'approve' ? 'APPROVED' : decision === 'reject' ? 'REJECTED' : decision;

  if (type === 'job') {
    const payload =
      normalizedStatus === 'REJECTED'
        ? { status: 'REJECTED', reject_reason: reason, reason }
        : { status: normalizedStatus };
    const res = await client.patch(`/moderation/jobs/${id}/status`, payload);
    return res.data?.data ?? true;
  }

  // Nếu có endpoint riêng cho company thì chỉnh lại đúng path của backend
  const payload =
    normalizedStatus === 'REJECTED'
      ? { status: 'REJECTED', reject_reason: reason, reason }
      : { status: normalizedStatus };
  const res = await client.patch(`/moderation/companies/${id}/status`, payload);
  return res.data?.data ?? true;
}