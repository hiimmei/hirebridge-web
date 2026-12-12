const candidateService = require('../services/candidate.service');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

/**
 * Allowed profile update fields.
 */
const ALLOWED_FIELDS = [
  'full_name',
  'phone',
  'address',
  'bio',
  'education',
  'skills',
  'experience',
  'preferences',
];

/**
 * Check authenticated candidate.
 */
const requireCandidate = (req) => {
  if (!req.user || !req.user.id) {
    throw new ApiError(
      401,
      'Authentication required'
    );
  }

  if (req.user.role !== 'CANDIDATE') {
    throw new ApiError(
      403,
      'Access denied'
    );
  }

  return req.user.id;
};

/**
 * Check whether a value is an object.
 */
const isObject = (value) => {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value)
  );
};

/**
 * Validate a text field.
 */
const validateText = (
  value,
  field,
  maxLength,
  allowEmpty = false
) => {
  if (
    typeof value !== 'string' ||
    value.length > maxLength ||
    (!allowEmpty && value.trim().length === 0)
  ) {
    throw new ApiError(
      400,
      `Invalid ${field}`
    );
  }
};

/**
 * Validate candidate profile update payload.
 */
const validateUpdateProfile = (body) => {
  if (!isObject(body)) {
    throw new ApiError(
      400,
      'Request body must be an object'
    );
  }

  const fields = Object.keys(body);

  if (fields.length === 0) {
    throw new ApiError(
      400,
      'At least one profile field is required'
    );
  }

  // Reject unauthorized fields.
  for (const field of fields) {
    if (!ALLOWED_FIELDS.includes(field)) {
      throw new ApiError(
        400,
        `Field ${field} is not allowed`
      );
    }
  }

  // Validate full name.
  if (body.full_name !== undefined) {
    validateText(
      body.full_name,
      'full_name',
      255
    );
  }

  // Validate phone number.
  if (
    body.phone !== undefined &&
    body.phone !== null
  ) {
    validateText(body.phone, 'phone', 20);

    if (!/^\+?[0-9][0-9 ()-]{6,19}$/.test(body.phone)) {
      throw new ApiError(
        400,
        'Invalid phone number'
      );
    }

    const digitCount =
      body.phone.replace(/\D/g, '').length;

    if (digitCount < 7 || digitCount > 15) {
      throw new ApiError(
        400,
        'Invalid phone number'
      );
    }
  }

  // Validate address.
  if (
    body.address !== undefined &&
    body.address !== null
  ) {
    validateText(
      body.address,
      'address',
      255,
      true
    );
  }

  // Validate biography.
  if (
    body.bio !== undefined &&
    body.bio !== null
  ) {
    validateText(
      body.bio,
      'bio',
      5000,
      true
    );
  }

  // Validate education.
  if (body.education !== undefined) {
    if (!Array.isArray(body.education)) {
      throw new ApiError(
        400,
        'education must be an array'
      );
    }

    for (const item of body.education) {
      if (!isObject(item)) {
        throw new ApiError(
          400,
          'Invalid education item'
        );
      }

      validateText(item.school, 'school', 255);
      validateText(item.major, 'major', 255);
    }
  }

  // Validate skills.
  if (body.skills !== undefined) {
    if (!Array.isArray(body.skills)) {
      throw new ApiError(
        400,
        'skills must be an array'
      );
    }

    for (const skill of body.skills) {
      validateText(skill, 'skill', 100);
    }
  }

  // Validate experience.
  if (body.experience !== undefined) {
    if (!Array.isArray(body.experience)) {
      throw new ApiError(
        400,
        'experience must be an array'
      );
    }

    for (const item of body.experience) {
      if (!isObject(item)) {
        throw new ApiError(
          400,
          'Invalid experience item'
        );
      }

      validateText(item.company, 'company', 255);
      validateText(item.position, 'position', 255);

      if (item.description !== undefined) {
        validateText(
          item.description,
          'description',
          5000,
          true
        );
      }
    }
  }

  // Preferences are validated by the service.
  return body;
};

/**
 * GET /api/candidate/profile
 *
 * Retrieve the authenticated candidate's profile.
 */
const getProfile = async (req, res, next) => {
  try {
    const userId = requireCandidate(req);

    const profile =
      await candidateService.getProfile(userId);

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

/**
 * PUT /api/candidate/profile
 *
 * Update the authenticated candidate's profile.
 */
const updateProfile = async (req, res, next) => {
  try {
    // 1. Check authentication and role.
    const userId = requireCandidate(req);

    // 2. Validate request body.
    const data = validateUpdateProfile(req.body);

    // 3. Update candidate profile.
    const profile =
      await candidateService.updateProfile(
        userId,
        data
      );

    const getSavedJobs = async (req, res, next) => {
      try {
        const data = await candidateService.getSavedJobs(req.user.id);
        return res.status(200).json({ success: true, message: 'Fetched saved jobs', data });
      } catch (error) {
        next(error);
      }
    };

    const saveJob = async (req, res, next) => {
      try {
        const data = await candidateService.saveJob(req.user.id, req.params.jobId);
        return res.status(201).json({ success: true, message: 'Job saved successfully', data });
      } catch (error) {
        next(error);
      }
    };

    const unsaveJob = async (req, res, next) => {
      try {
        await candidateService.unsaveJob(req.user.id, req.params.jobId);
        return res.status(200).json({ success: true, message: 'Job removed from saved list' });
      } catch (error) {
        next(error);
      }
    };

    // 4. Handle missing candidate.
    if (!profile) {
      throw new ApiError(
        404,
        'Candidate profile not found'
      );
    }

    // 5. Return successful response.
    return sendSuccess(
      res,
      200,
      'Candidate profile updated successfully',
      profile
    );

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};