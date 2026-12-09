const {
  sequelize,
  User,
  CandidateProfile,
} = require('../models');

const ApiError = require('../utils/apiError');

/**
 * Retrieve a candidate's profile by user ID.
 */
const getProfile = async (userId, transaction) => {
  return User.findOne({
    where: {
      id: userId,
      role: 'CANDIDATE',
      is_active: true,
    },

    attributes: [
      'id',
      'email',
      'full_name',
      'role',
    ],

    include: [
      {
        model: CandidateProfile,
        as: 'candidateProfile',

        attributes: [
          'id',
          'user_id',
          'phone',
          'address',
          'bio',
          'education',
          'skills',
          'experience',
          'preferences',
          'cv_url',
          'avatar_url',
          'is_public',
          'created_at',
          'updated_at',
        ],

        required: false,
      },
    ],

    transaction,
  });
};

/**
 * Validate education, skills and experience.
 */
const validateProfileArrays = (data) => {
  const arrayFields = [
    'education',
    'skills',
    'experience',
  ];

  for (const field of arrayFields) {
    if (
      data[field] !== undefined &&
      !Array.isArray(data[field])
    ) {
      throw new ApiError(
        400,
        `${field} must be an array`
      );
    }
  }
};

/**
 * Update candidate profile information.
 *
 * @param {number} userId - Authenticated user ID.
 * @param {Object} data - Profile information.
 * @returns {Promise<Object|null>} Updated profile.
 */
const updateProfile = async (userId, data) => {
  validateProfileArrays(data);

  return sequelize.transaction(async (transaction) => {
    // 1. Find and lock candidate account.
    const user = await User.findOne({
      where: {
        id: userId,
        role: 'CANDIDATE',
        is_active: true,
      },

      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      return null;
    }

    // 2. Update allowed user fields.
    if (data.full_name !== undefined) {
      await user.update(
        {
          full_name: data.full_name,
        },
        { transaction }
      );
    }

    // 3. Find or create candidate profile.
    const [profile] = await CandidateProfile.findOrCreate({
      where: {
        user_id: userId,
      },

      defaults: {
        user_id: userId,
      },

      transaction,
    });

    // 4. Whitelist allowed profile fields.
    const allowedFields = [
      'phone',
      'address',
      'bio',
      'education',
      'skills',
      'experience',
    ];

    const profileData = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        profileData[field] = data[field];
      }
    }

    // 5. Update candidate profile.
    if (Object.keys(profileData).length > 0) {
      await profile.update(
        profileData,
        { transaction }
      );
    }

    // 6. Return updated profile.
    return getProfile(userId, transaction);
  });
};

// Maintain compatibility with Commit 13.
const updateBasicProfile = updateProfile;

module.exports = {
  getProfile,
  updateBasicProfile,
  updateProfile,
};