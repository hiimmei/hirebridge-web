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

/**
 * Retrieve an approved company by ID
 * with its latest approved jobs.
 *
 * @param {number} companyId - Company ID.
 * @returns {Promise<Object|null>} Company details.
 */
const getCompanyById = async (companyId) => {
  return Company.findOne({
    where: {
      id: companyId,
      verify_status: 'APPROVED',
    },

    attributes: [
      'id',
      'name',
      'logo_url',
      'industry_id',
      'size',
      'website',
      'address',
      'description',
      'verify_status',
    ],

    include: [
      {
        model: Job,
        as: 'jobs',

        where: {
          status: 'APPROVED',
        },

        attributes: [
          'id',
          'title',
          'location',
          'level',
          'work_type',
          'salary_min',
          'salary_max',
          'status',
          'deadline',
          'created_at',
        ],

        required: false,
        separate: true,
        limit: 10,

        order: [
          ['created_at', 'DESC'],
          ['id', 'DESC'],
        ],
      },
    ],
  });
};

module.exports = {
  getApprovedJobs,
  getJobById,
  getCompanyById,
};