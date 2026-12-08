const { Job } = require('../models');

/**
 * Retrieve all approved jobs for the public home page.
 *
 * @returns {Promise<Array>} Approved job records.
 */
const getApprovedJobs = async () => {
  return Job.findAll({
    where: {
      status: 'APPROVED',
    },
    order: [
      ['created_at', 'DESC'],
      ['id', 'DESC'],
    ],
  });
};

module.exports = {
  getApprovedJobs,
};