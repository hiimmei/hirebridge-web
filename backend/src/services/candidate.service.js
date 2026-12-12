const {
  sequelize,
  User,
  CandidateProfile,
} = require('../models');

const ApiError = require('../utils/apiError');

// 1. Lấy danh sách việc làm đã lưu của Candidate
const getSavedJobs = async (userId) => {
  const savedList = await SavedJob.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Job, // Lưu ý: thêm `as: 'job'` nếu models/index.js có khai báo alias
        where: { status: 'APPROVED' },
        include: [{ model: Company }], // thêm `as: 'company'` nếu có alias
      },
    ],
    order: [['created_at', 'DESC']],
  });
  return savedList;
};

// 2. Lưu một tin tuyển dụng
const saveJob = async (userId, jobId) => {
  const job = await Job.findOne({ where: { id: jobId, status: 'APPROVED' } });
  if (!job) {
    throw new ApiError(404, 'Không tìm thấy tin tuyển dụng hợp lệ');
  }

  const [savedItem, created] = await SavedJob.findOrCreate({
    where: { user_id: userId, job_id: Number(jobId) },
    defaults: { user_id: userId, job_id: Number(jobId) },
  });

  return { savedItem, created };
};

// 3. Bỏ lưu tin tuyển dụng
const unsaveJob = async (userId, jobId) => {
  const deleted = await SavedJob.destroy({
    where: { user_id: userId, job_id: Number(jobId) },
  });
  if (!deleted) {
    throw new ApiError(404, 'Tin tuyển dụng chưa có trong danh sách đã lưu');
  }
  return true;
};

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
 * Validate candidate career preferences.
 */
const validatePreferences = (preferences) => {
  if (preferences === undefined) {
    return;
  }

  // Preferences must be a JSON object.
  if (
    preferences === null ||
    typeof preferences !== 'object' ||
    Array.isArray(preferences)
  ) {
    throw new ApiError(
      400,
      'preferences must be an object'
    );
  }

  // Validate job level.
  const allowedLevels = [
    'INTERN',
    'FRESHER',
    'JUNIOR',
  ];

  if (
    preferences.level !== undefined &&
    !allowedLevels.includes(preferences.level)
  ) {
    throw new ApiError(
      400,
      'Invalid preferred job level'
    );
  }

  // Validate work type.
  const allowedWorkTypes = [
    'ONSITE',
    'REMOTE',
    'HYBRID',
  ];

  if (
    preferences.work_type !== undefined &&
    !allowedWorkTypes.includes(preferences.work_type)
  ) {
    throw new ApiError(
      400,
      'Invalid preferred work type'
    );
  }

  // Validate text fields.
  const textFields = [
    'location',
    'desired_position',
  ];

  for (const field of textFields) {
    if (
      preferences[field] !== undefined &&
      (
        typeof preferences[field] !== 'string' ||
        preferences[field].trim().length === 0 ||
        preferences[field].length > 255
      )
    ) {
      throw new ApiError(
        400,
        `${field} must be a non-empty string of at most 255 characters`
      );
    }
  }

  // Validate expected salary.
  const salaryFields = [
    'expected_salary_min',
    'expected_salary_max',
  ];

  for (const field of salaryFields) {
    if (
      preferences[field] !== undefined &&
      (
        !Number.isSafeInteger(preferences[field]) ||
        preferences[field] < 0
      )
    ) {
      throw new ApiError(
        400,
        `${field} must be a non-negative integer`
      );
    }
  }

  // Validate salary range.
  if (
    preferences.expected_salary_min !== undefined &&
    preferences.expected_salary_max !== undefined &&
    preferences.expected_salary_min >
    preferences.expected_salary_max
  ) {
    throw new ApiError(
      400,
      'Expected minimum salary cannot exceed maximum salary'
    );
  }
};

/**
 * Update candidate profile information.
 */
const updateProfile = async (userId, data) => {
  validateProfileArrays(data);
  validatePreferences(data.preferences);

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
      'preferences',
    ];

    const profileData = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        profileData[field] = data[field];
      }
    }

    // 5. Whitelist preference fields.
    if (data.preferences !== undefined) {
      const allowedPreferenceFields = [
        'location',
        'level',
        'work_type',
        'expected_salary_min',
        'expected_salary_max',
        'desired_position',
      ];

      profileData.preferences = {};

      for (const field of allowedPreferenceFields) {
        if (data.preferences[field] !== undefined) {
          profileData.preferences[field] =
            data.preferences[field];
        }
      }
    }

    // 6. Update candidate profile.
    if (Object.keys(profileData).length > 0) {
      await profile.update(
        profileData,
        { transaction }
      );
    }

    // 7. Return updated profile.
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