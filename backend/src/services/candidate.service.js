const {
  sequelize,
  User,
  CandidateProfile,
} = require('../models');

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
 * Update basic candidate profile information.
 *
 * @param {number} userId - Authenticated user ID.
 * @param {Object} data - Basic profile information.
 * @returns {Promise<Object|null>} Updated profile.
 */
const updateBasicProfile = async (userId, data) => {
  return sequelize.transaction(async (transaction) => {
    // 1. Find and lock the candidate account.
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

    // 3. Find or create the candidate profile.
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

    // 6. Return the updated profile.
    return getProfile(userId, transaction);
  });
};

module.exports = {
  getProfile,
  updateBasicProfile,
};