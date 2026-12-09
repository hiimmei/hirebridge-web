const { Job, Company } = require('../models');

/**
 * Retrieve approved jobs with pagination
 * and company information.
 */
const getApprovedJobs = async (page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  const { count, rows } = await Job.findAndCountAll({
    where: {
      status: 'APPROVED',
    },

    include: [
      {
        model: Company,
        as: 'company',
        attributes: [
          'id',
          'name',
          'logo_url',
          'industry_id',
          'address',
        ],
      },
    ],

    limit: pageSize,
    offset,

    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });

  return {
    items: rows,

    pagination: {
      page,
      pageSize,
      totalItems: count,
      totalPages: Math.ceil(count / pageSize),
    },
  };
};

/**
 * Retrieve an approved job by ID
 * with detailed company information.
 *
 * @param {number} jobId - Job ID.
 * @returns {Promise<Object|null>} Job details.
 */
const getJobById = async (jobId) => {
  return Job.findOne({
    where: {
      id: jobId,
      status: 'APPROVED',
    },

    include: [
      {
        model: Company,
        as: 'company',
        attributes: [
          'id',
          'name',
          'logo_url',
          'industry_id',
          'address',
          'description',
          'website',
          'size',
        ],
      },
    ],
  });
};

module.exports = {
  getApprovedJobs,
  getJobById,
};