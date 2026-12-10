const employerService = require('../services/employer.service');
const { sendSuccess } = require('../utils/apiResponse');

const getMyCompany = async (req, res, next) => {
  try {
    const company = await employerService.getMyCompany(req.user.id);
    return sendSuccess(res, 200, 'Fetched company profile successfully', company);
  } catch (error) {
    return next(error);
  }
};

const upsertMyCompany = async (req, res, next) => {
  try {
    const { company, created } = await employerService.upsertMyCompany(
      req.user.id,
      req.body
    );
    return sendSuccess(
      res,
      created ? 201 : 200,
      created
        ? 'Company profile created successfully'
        : 'Company profile updated successfully',
      company
    );
  } catch (error) {
    return next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const job = await employerService.createJob(req.user.id, req.body);
    return sendSuccess(
      res,
      201,
      'Job created successfully and is pending moderation',
      job
    );
  } catch (error) {
    return next(error);
  }
};

const listMyJobs = async (req, res, next) => {
  try {
    const result = await employerService.listMyJobs(req.user.id, req.query);
    return sendSuccess(res, 200, 'Fetched employer jobs successfully', result);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMyCompany,
  upsertMyCompany,
  createJob,
  listMyJobs,
};