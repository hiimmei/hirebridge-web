const homeService = require('../services/home.service');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

/**
 * GET /api/home/jobs
 * Retrieve paginated approved jobs.
 *
 * Access: Public
 */
const getJobs = async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > 100 ||
      !Number.isSafeInteger((page - 1) * pageSize)
    ) {
      throw new ApiError(400, 'Invalid pagination parameters');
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

module.exports = {
  getJobs,
};