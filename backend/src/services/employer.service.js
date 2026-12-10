const { Company, Job } = require('../models');
const ApiError = require('../utils/apiError');

const VALID_JOB_LEVELS = ['INTERN', 'FRESHER', 'JUNIOR'];
const VALID_WORK_TYPES = ['ONSITE', 'REMOTE', 'HYBRID'];
const VALID_JOB_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CLOSED',
  'HIDDEN_TIER1',
];

const parseNonNegativeInteger = (value) => {
  if (
    value === undefined ||
    value === null ||
    value === '' ||
    typeof value === 'boolean'
  ) {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    return null;
  }
  return num;
};

const parsePositiveInteger = (value) => {
  const num = parseNonNegativeInteger(value);
  return num !== null && num > 0 ? num : null;
};

const isValidDateOnly = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const toNullableTrimmedString = (value) => {
  if (value === null) return null;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const getMyCompany = async (userId) => {
  const company = await Company.findOne({
    where: { user_id: userId },
  });

  if (!company) {
    throw new ApiError(404, 'Company profile not found for this employer');
  }

  return company;
};

const upsertMyCompany = async (userId, payload = {}) => {
  const existingCompany = await Company.findOne({
    where: { user_id: userId },
  });

  const errors = [];
  const rawName = payload.name;
  const rawIndustryId =
    payload.industry_id !== undefined ? payload.industry_id : payload.industryId;
  const rawLogoUrl =
    payload.logo_url !== undefined ? payload.logo_url : payload.logoUrl;
  const rawTaxCode =
    payload.tax_code !== undefined ? payload.tax_code : payload.taxCode;
  const rawLicenseNote =
    payload.license_note !== undefined
      ? payload.license_note
      : payload.licenseNote;

  const updateData = {};

  if (rawName !== undefined) {
    if (typeof rawName !== 'string' || rawName.trim().length === 0) {
      errors.push({ field: 'name', message: 'Company name cannot be empty' });
    } else if (rawName.trim().length > 255) {
      errors.push({
        field: 'name',
        message: 'Company name must not exceed 255 characters',
      });
    } else {
      updateData.name = rawName.trim();
    }
  } else if (!existingCompany) {
    errors.push({ field: 'name', message: 'Company name is required' });
  }

  if (rawIndustryId !== undefined) {
    if (rawIndustryId === null || rawIndustryId === '') {
      updateData.industry_id = null;
    } else {
      const parsedIndustryId = parsePositiveInteger(rawIndustryId);
      if (parsedIndustryId === null) {
        errors.push({
          field: 'industry_id',
          message: 'industry_id must be a positive integer',
        });
      } else {
        updateData.industry_id = parsedIndustryId;
      }
    }
  }

  const optionalTextFields = [
    ['size', payload.size, 100],
    ['website', payload.website, 500],
    ['address', payload.address, 500],
    ['description', payload.description, null],
    ['logo_url', rawLogoUrl, 500],
    ['tax_code', rawTaxCode, 50],
    ['license_note', rawLicenseNote, null],
  ];

  for (const [field, value, maxLen] of optionalTextFields) {
    if (value === undefined) continue;
    if (value !== null && typeof value !== 'string') {
      errors.push({ field, message: `${field} must be a string` });
      continue;
    }
    const normalized = toNullableTrimmedString(value);
    if (normalized !== null && maxLen && normalized.length > maxLen) {
      errors.push({
        field,
        message: `${field} must not exceed ${maxLen} characters`,
      });
      continue;
    }
    updateData[field] = normalized;
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Invalid company profile payload', errors);
  }

  if (existingCompany) {
    await existingCompany.update(updateData);
    return { company: existingCompany, created: false };
  }

  const company = await Company.create({
    user_id: userId,
    verify_status: 'PENDING',
    ...updateData,
  });

  return { company, created: true };
};

const createJob = async (userId, payload = {}) => {
  const company = await Company.findOne({
    where: { user_id: userId },
  });

  if (!company) {
    throw new ApiError(
      400,
      'Please create your company profile via PUT /api/employer/company before posting a job'
    );
  }

  const errors = [];

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const description =
    typeof payload.description === 'string' ? payload.description.trim() : '';
  const location =
    typeof payload.location === 'string' ? payload.location.trim() : '';

  const rawLevel =
    typeof payload.level === 'string' ? payload.level.trim().toUpperCase() : '';
  const rawWorkTypeSource =
    payload.work_type !== undefined ? payload.work_type : payload.workType;
  const rawWorkType =
    typeof rawWorkTypeSource === 'string'
      ? rawWorkTypeSource.trim().toUpperCase()
      : '';

  const rawSalaryMin =
    payload.salary_min !== undefined
      ? payload.salary_min
      : payload.min_salary !== undefined
        ? payload.min_salary
        : payload.salaryMin;
  const rawSalaryMax =
    payload.salary_max !== undefined
      ? payload.salary_max
      : payload.max_salary !== undefined
        ? payload.max_salary
        : payload.salaryMax;

  const salaryMin = parseNonNegativeInteger(rawSalaryMin);
  const salaryMax = parseNonNegativeInteger(rawSalaryMax);

  if (!title) {
    errors.push({ field: 'title', message: 'title is required' });
  } else if (title.length > 255) {
    errors.push({
      field: 'title',
      message: 'title must not exceed 255 characters',
    });
  }

  if (!description) {
    errors.push({ field: 'description', message: 'description is required' });
  }

  if (!location) {
    errors.push({ field: 'location', message: 'location is required' });
  } else if (location.length > 255) {
    errors.push({
      field: 'location',
      message: 'location must not exceed 255 characters',
    });
  }

  if (!VALID_JOB_LEVELS.includes(rawLevel)) {
    errors.push({
      field: 'level',
      message: `level must be one of: ${VALID_JOB_LEVELS.join(', ')}`,
    });
  }

  if (!VALID_WORK_TYPES.includes(rawWorkType)) {
    errors.push({
      field: 'work_type',
      message: `work_type must be one of: ${VALID_WORK_TYPES.join(', ')}`,
    });
  }

  if (salaryMin === null) {
    errors.push({
      field: 'salary_min',
      message: 'salary_min is required and must be a non-negative integer',
    });
  }

  if (salaryMax === null) {
    errors.push({
      field: 'salary_max',
      message: 'salary_max is required and must be a non-negative integer',
    });
  }

  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    errors.push({
      field: 'salary_min',
      message: 'salary_min must be less than or equal to salary_max',
    });
  }

  let industryId = null;
  const rawIndustryId =
    payload.industry_id !== undefined ? payload.industry_id : payload.industryId;
  if (rawIndustryId !== undefined && rawIndustryId !== null && rawIndustryId !== '') {
    industryId = parsePositiveInteger(rawIndustryId);
    if (industryId === null) {
      errors.push({
        field: 'industry_id',
        message: 'industry_id must be a positive integer',
      });
    }
  }

  let requirements = null;
  if (payload.requirements !== undefined && payload.requirements !== null) {
    if (typeof payload.requirements !== 'string') {
      errors.push({
        field: 'requirements',
        message: 'requirements must be a string',
      });
    } else {
      requirements = toNullableTrimmedString(payload.requirements);
    }
  }

  let skills = null;
  if (payload.skills !== undefined && payload.skills !== null) {
    if (!Array.isArray(payload.skills)) {
      errors.push({ field: 'skills', message: 'skills must be an array' });
    } else {
      skills = payload.skills;
    }
  }

  let deadline = null;
  if (payload.deadline !== undefined && payload.deadline !== null && payload.deadline !== '') {
    if (!isValidDateOnly(payload.deadline)) {
      errors.push({
        field: 'deadline',
        message: 'deadline must be a valid date in YYYY-MM-DD format',
      });
    } else {
      deadline = payload.deadline;
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Invalid job payload', errors);
  }

  const job = await Job.create({
    company_id: company.id,
    title,
    description,
    requirements,
    location,
    level: rawLevel,
    work_type: rawWorkType,
    industry_id: industryId,
    salary_min: salaryMin,
    salary_max: salaryMax,
    skills,
    deadline,
    status: 'PENDING',
    reject_reason: null,
  });

  return job;
};

const listMyJobs = async (userId, query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit || query.pageSize, 10) || 10;
  const limit = Math.min(100, Math.max(1, rawLimit));
  const offset = (page - 1) * limit;

  const company = await Company.findOne({
    where: { user_id: userId },
  });

  if (!company) {
    return {
      items: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
    };
  }

  const where = { company_id: company.id };

  if (query.status !== undefined && query.status !== '') {
    const normalizedStatus = String(query.status).trim().toUpperCase();
    if (!VALID_JOB_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(400, 'Invalid status filter', [
        {
          field: 'status',
          message: `status must be one of: ${VALID_JOB_STATUSES.join(', ')}`,
        },
      ]);
    }
    where.status = normalizedStatus;
  }

  const { count, rows } = await Job.findAndCountAll({
    where,
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
    limit,
    offset,
  });

  return {
    items: rows,
    pagination: {
      page,
      limit,
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

module.exports = {
  getMyCompany,
  upsertMyCompany,
  createJob,
  listMyJobs,
};