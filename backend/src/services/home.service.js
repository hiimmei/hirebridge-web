const { Job, Company } = require('../models');

/**
 * Retrieve approved jobs with pagination
 * and company information.
 *
 * @param {number} page - Current page number.
 * @param {number} pageSize - Number of jobs per page.
 * @returns {Promise<Object>} Jobs and pagination metadata.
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

module.exports = {
  getApprovedJobs,
};