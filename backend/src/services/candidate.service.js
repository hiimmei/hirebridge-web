const { User, CandidateProfile } = require('../models');

/**
 * Retrieve a candidate's profile by user ID.
 *
 * @param {number} userId - Authenticated user ID.
 * @returns {Promise<Object|null>} Candidate profile.
 */
const getProfile = async (userId) => {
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
  });
};

module.exports = {
  getProfile,
};