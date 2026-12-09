const homeService = require('../services/home.service');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

/**
 * Validate a positive integer parameter.
 */
const parsePositiveInteger = (
  value,
  defaultValue,
  fieldName,
  maxValue = Number.MAX_SAFE_INTEGER
) => {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== 'string' ||
    !/^[1-9]\d*$/.test(value)
  ) {
    throw new ApiError(
      400,
      `${fieldName} must be a positive integer`
    );
  }

  const parsedValue = Number(value);

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue > maxValue
  ) {
    throw new ApiError(
      400,
      `${fieldName} must not exceed ${maxValue}`
    );
  }

  return parsedValue;
};

/**
 * GET /api/home/jobs
 * Retrieve paginated approved jobs.
 *
 * Access: Public
 */
const getJobs = async (req, res, next) => {
  try {
    const page = parsePositiveInteger(
      req.query.page,
      DEFAULT_PAGE,
      'page'
    );

    const pageSize = parsePositiveInteger(
      req.query.pageSize,
      DEFAULT_PAGE_SIZE,
      'pageSize',
      MAX_PAGE_SIZE
    );

    const offset = (page - 1) * pageSize;

    if (!Number.isSafeInteger(offset)) {
      throw new ApiError(
        400,
        'Pagination offset is too large'
      );
    }

    const result = await homeService.getApprovedJobs(
      page,
      pageSize
    );

    return sendSuccess(
      res,
      200,
      'Jobs retrieved successfully',
      result
    );

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/home/jobs/:id
 * Retrieve an approved job by ID.
 *
 * Access: Public
 */
const getJobDetail = async (req, res, next) => {
  try {
    const jobId = parsePositiveInteger(
      req.params.id,
      undefined,
      'Job ID',
      4294967295
    );

    const job = await homeService.getJobById(jobId);

    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    return sendSuccess(
      res,
      200,
      'Job details retrieved successfully',
      job
    );

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/home/companies/:id
 * Retrieve an approved company and its approved jobs.
 *
 * Access: Public
 */
const getCompanyDetail = async (req, res, next) => {
  try {
    const companyId = parsePositiveInteger(
      req.params.id,
      undefined,
      'Company ID',
      4294967295
    );

    const company = await homeService.getCompanyById(
      companyId
    );

    if (!company) {
      throw new ApiError(404, 'Company not found');
    }

    return sendSuccess(
      res,
      200,
      'Company details retrieved successfully',
      company
    );

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobDetail,
  getCompanyDetail,
};