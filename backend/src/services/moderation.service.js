const db = require('../models');
const ApiError = require('../utils/apiError');

const { Company, Job, User, DeletionQueue } = db;

const ALLOWED_JOB_MODERATION_STATUSES = [
  'APPROVED',
  'REJECTED',
  'HIDDEN_TIER1',
];

const VALID_QUEUE_TYPES = ['all', 'companies', 'jobs'];

const parsePositiveId = (rawId) => {
  if (rawId === undefined || rawId === null || !/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const getPendingQueue = async (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit || query.pageSize, 10) || 10;
  const limit = Math.min(100, Math.max(1, rawLimit));
  const offset = (page - 1) * limit;

  const rawType = query.type ? String(query.type).trim().toLowerCase() : 'all';
  if (!VALID_QUEUE_TYPES.includes(rawType)) {
    throw new ApiError(400, 'Invalid queue type filter', [
      {
        field: 'type',
        message: `type must be one of: ${VALID_QUEUE_TYPES.join(', ')}`,
      },
    ]);
  }

  const result = {};

  if (rawType === 'all' || rawType === 'companies') {
    const { count, rows } = await Company.findAndCountAll({
      where: { verify_status: 'PENDING' },
      include: User
        ? [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'email', 'full_name'],
            },
          ]
        : [],
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit,
      offset,
    });

    result.companies = {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  if (rawType === 'all' || rawType === 'jobs') {
    const { count, rows } = await Job.findAndCountAll({
      where: { status: 'PENDING' },
      include: Company
        ? [
            {
              model: Company,
              as: 'company',
              attributes: ['id', 'name', 'verify_status'],
            },
          ]
        : [],
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
      limit,
      offset,
    });

    result.jobs = {
      items: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  return result;
};

const updateJobStatus = async (rawJobId, payload = {}, reviewerId = null) => {
  const jobId = parsePositiveId(rawJobId);
  if (!jobId) {
    throw new ApiError(400, 'Invalid job ID', [
      { field: 'id', message: 'Job ID must be a positive integer' },
    ]);
  }

  const errors = [];
  const rawStatus =
    typeof payload.status === 'string'
      ? payload.status.trim().toUpperCase()
      : '';

  if (!ALLOWED_JOB_MODERATION_STATUSES.includes(rawStatus)) {
    errors.push({
      field: 'status',
      message: `status must be one of: ${ALLOWED_JOB_MODERATION_STATUSES.join(', ')}`,
    });
  }

  const rawReasonSource =
    payload.reject_reason !== undefined
      ? payload.reject_reason
      : payload.reason;

  let trimmedReason = null;
  if (rawReasonSource !== undefined && rawReasonSource !== null) {
    if (typeof rawReasonSource !== 'string') {
      errors.push({
        field: 'reject_reason',
        message: 'reject_reason must be a string',
      });
    } else {
      const normalized = rawReasonSource.trim();
      trimmedReason = normalized.length > 0 ? normalized : null;
    }
  }

  if (rawStatus === 'REJECTED' && !trimmedReason) {
    errors.push({
      field: 'reject_reason',
      message: 'reject_reason is required when status is REJECTED',
    });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Invalid moderation payload', errors);
  }

  const job = await Job.findByPk(jobId, {
    include: Company
      ? [
          {
            model: Company,
            as: 'company',
            attributes: ['id', 'name', 'verify_status'],
          },
        ]
      : [],
  });

  if (!job) {
    throw new ApiError(404, `Job with ID ${jobId} not found`);
  }

  const previousStatus = job.status;
  const updateData = { status: rawStatus };
  if (rawStatus === 'APPROVED') {
    updateData.reject_reason = null;
  } else if (rawStatus === 'REJECTED') {
    updateData.reject_reason = trimmedReason;
  } else if (rawStatus === 'HIDDEN_TIER1' && trimmedReason !== null) {
    updateData.reject_reason = trimmedReason;
  }

  await job.update(updateData);

  if (rawStatus === 'HIDDEN_TIER1' && DeletionQueue) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    await DeletionQueue.create({
      target_type: 'JOB',
      target_id: job.id,
      previous_status: previousStatus,
      status: 'PENDING_REVIEW',
      reason: trimmedReason || 'Hidden by consultant (Tier-1)',
      hidden_by: reviewerId,
      hidden_at: now,
      expires_at: expiresAt,
    });
  }

  return job;
};

const hideToTier1Queue = async (payload = {}, reviewerId = null) => {
  const normalizedType = String(payload.target_type || '')
    .trim()
    .toUpperCase();
  const targetId = parsePositiveId(payload.target_id);
  const reason =
    typeof payload.reason === 'string' ? payload.reason.trim() : '';

  if (!['JOB', 'COMPANY'].includes(normalizedType)) {
    throw new ApiError(400, 'target_type must be JOB or COMPANY');
  }
  if (!targetId) {
    throw new ApiError(400, 'target_id must be a positive integer');
  }
  if (!reason) {
    throw new ApiError(400, 'reason is required for Tier-1 soft hide');
  }

  const model = normalizedType === 'JOB' ? Job : Company;
  const record = await model.findByPk(targetId);
  if (!record) {
    throw new ApiError(404, `${normalizedType} with ID ${targetId} not found`);
  }

  const previousStatus =
    normalizedType === 'JOB' ? record.status : record.verify_status;

  if (normalizedType === 'JOB') {
    await record.update({ status: 'HIDDEN_TIER1', reject_reason: reason });
  } else {
    await record.update({ verify_status: 'HIDDEN_TIER1' });
  }

  let queueItem = null;
  if (DeletionQueue) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    queueItem = await DeletionQueue.create({
      target_type: normalizedType,
      target_id: record.id,
      previous_status: previousStatus,
      status: 'PENDING_REVIEW',
      reason,
      hidden_by: reviewerId,
      hidden_at: now,
      expires_at: expiresAt,
    });
  }

  return { record, queueItem };
};

module.exports = {
  getPendingQueue,
  updateJobStatus,
  hideToTier1Queue,
};