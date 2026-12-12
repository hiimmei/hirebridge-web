const express = require('express');
const router = express.Router();
const moderationController = require('../controllers/moderation.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

router.use(authenticate, authorizeRoles('CONSULTANT'));

router.get('/pending', moderationController.getPendingQueue);
router.patch('/jobs/:id/status', moderationController.updateJobModerationStatus);
router.post('/hide', moderationController.hideViolationTier1);

module.exports = router;
```[cite: 15, 16]

#### B. `backend/src/controllers/moderation.controller.js`
```javascript
const moderationService = require('../services/moderation.service');
const { sendSuccess } = require('../utils/apiResponse');

const getPendingQueue = async (req, res, next) => {
  try {
    const data = await moderationService.getPendingItems();
    return sendSuccess(res, 200, 'Pending moderation items retrieved', data);
  } catch (error) {
    next(error);
  }
};

const updateJobModerationStatus = async (req, res, next) => {
  try {
    const updatedJob = await moderationService.moderateJob(
      req.params.id,
      req.body,
      req.user.id
    );
    return sendSuccess(res, 200, 'Job moderation status updated', { job: updatedJob });
  } catch (error) {
    next(error);
  }
};

const hideViolationTier1 = async (req, res, next) => {
  try {
    const result = await moderationService.hideToTier1Queue(req.body, req.user.id);
    return sendSuccess(res, 200, 'Record moved to Tier-1 review queue', result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPendingQueue,
  updateJobModerationStatus,
  hideViolationTier1,
};
```[cite: 15, 16]

#### C. `backend/src/services/moderation.service.js`
*(Kiểm tra lại tên model và cột trạng thái trong `src/models/` của bạn trước khi chạy — ví dụ `Job`, `Company`, `DeletionQueue`)*[cite: 15, 16].

```javascript
const { Job, Company, DeletionQueue } = require('../models');
const ApiError = require('../utils/apiError');

const ALLOWED_DECISIONS = ['APPROVED', 'REJECTED', 'HIDDEN_TIER1'];

const getPendingItems = async () => {
  const [pendingJobs, pendingCompanies] = await Promise.all([
    Job.findAll({
      where: { status: 'PENDING' },
      order: [['created_at', 'ASC']],
    }),
    Company.findAll({
      where: { verify_status: 'PENDING' },
      order: [['created_at', 'ASC']],
    }),
  ]);

  return {
    pending: {
      jobs: pendingJobs,
      companies: pendingCompanies,
    },
  };
};

const moderateJob = async (jobId, { status, reject_reason }, reviewerId) => {
  const normalizedStatus = String(status || '').toUpperCase();
  if (!ALLOWED_DECISIONS.includes(normalizedStatus)) {
    throw new ApiError(400, 'Invalid moderation status');
  }

  if (normalizedStatus === 'REJECTED' && (!reject_reason || !String(reject_reason).trim())) {
    throw new ApiError(400, 'reject_reason is required when rejecting a job');
  }

  const job = await Job.findByPk(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const previousStatus = job.status;
  job.status = normalizedStatus;
  if (normalizedStatus === 'REJECTED') {
    job.reject_reason = String(reject_reason).trim();
  }
  await job.save();

  if (normalizedStatus === 'HIDDEN_TIER1' && DeletionQueue) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    await DeletionQueue.create({
      target_type: 'JOB',
      target_id: job.id,
      previous_status: previousStatus,
      status: 'PENDING_REVIEW',
      reason: reject_reason ? String(reject_reason).trim() : 'Hidden by consultant (Tier-1)',
      hidden_by: reviewerId,
      hidden_at: now,
      expires_at: expiresAt,
    });
  }

  return job;
};

const hideToTier1Queue = async ({ target_type, target_id, reason }, reviewerId) => {
  const normalizedType = String(target_type || '').toUpperCase();
  if (!['JOB', 'COMPANY'].includes(normalizedType)) {
    throw new ApiError(400, 'target_type must be JOB or COMPANY');
  }
  if (!reason || !String(reason).trim()) {
    throw new ApiError(400, 'reason is required for Tier-1 soft hide');
  }

  const model = normalizedType === 'JOB' ? Job : Company;
  const record = await model.findByPk(target_id);
  if (!record) {
    throw new ApiError(404, `${normalizedType} not found`);
  }

  const previousStatus = record.status || record.verify_status;
  if (normalizedType === 'JOB') {
    record.status = 'HIDDEN_TIER1';
  } else {
    record.verify_status = 'HIDDEN_TIER1';
  }
  await record.save();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const queueItem = await DeletionQueue.create({
    target_type: normalizedType,
    target_id: record.id,
    previous_status: previousStatus,
    status: 'PENDING_REVIEW',
    reason: String(reason).trim(),
    hidden_by: reviewerId,
    hidden_at: now,
    expires_at: expiresAt,
  });

  return { record, queueItem };
};

module.exports = {
  getPendingItems,
  moderateJob,
  hideToTier1Queue,
};
```[cite: 15, 16]

---

### 3. Giao diện Consultant (`frontend/src/features/consultant/`)

Mở thư mục **`frontend/src/features/consultant/`** để xem các file trang/component hiện có (tương tự cấu trúc `features/admin/pages/`), và khi nhận dữ liệu từ API hàng đợi kiểm duyệt, luôn dùng guard an toàn cho mảng `jobs` và `companies` để tránh lỗi `Cannot read properties of undefined (reading 'jobs')`:

```javascript
const rawData = res?.data?.data ?? res?.data ?? {};
const jobs = Array.isArray(rawData?.pending?.jobs)
  ? rawData.pending.jobs
  : Array.isArray(rawData?.jobs)
  ? rawData.jobs
  : [];

const companies = Array.isArray(rawData?.pending?.companies)
  ? rawData.pending.companies
  : Array.isArray(rawData?.companies)
  ? rawData.companies
  : [];