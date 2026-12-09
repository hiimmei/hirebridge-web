const candidateService = require('../services/candidate.service');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

/**
 * GET /api/candidate/profile
 *
 * Retrieve the authenticated candidate's profile.
 *
 * Access: CANDIDATE
 */
const getProfile = async (req, res, next) => {
  try {
    // Ensure the request has an authenticated user.
    if (!req.user || !req.user.id) {
      throw new ApiError(
        401,
        'Authentication required'
      );
    }

    // Ensure the authenticated user is a candidate.
    if (req.user.role !== 'CANDIDATE') {
      throw new ApiError(
        403,
        'Access denied'
      );
    }

    const userId = req.user.id;

    const profile = await candidateService.getProfile(
      userId
    );

    if (!profile) {
      throw new ApiError(
        404,
        'Candidate profile not found'
      );
    }

    return sendSuccess(
      res,
      200,
      'Candidate profile retrieved successfully',
      profile
    );

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
};