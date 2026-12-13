const moderationService = require('../services/moderation.service');
const { sendSuccess } = require('../utils/apiResponse');

const getPendingQueue = async (req, res, next) => {
  try {
    const result = await moderationService.getPendingQueue(req.query);
    return sendSuccess(
      res,
      200,
      'Fetched pending moderation items successfully',
      result
    );
  } catch (error) {
    return next(error);
  }
};

const updateJobStatus = async (req, res, next) => {
  try {
    const job = await moderationService.updateJobStatus(
      req.params.id,
      req.body,
      req.user?.id
    );
    return sendSuccess(
      res,
      200,
      `Job status updated to ${job.status} successfully`,
      job
    );
  } catch (error) {
    return next(error);
  }
};

const hideViolationTier1 = async (req, res, next) => {
  try {
    const result = await moderationService.hideToTier1Queue(
      req.body,
      req.user?.id
    );
    return sendSuccess(
      res,
      200,
      'Record moved to Tier-1 review queue',
      result
    );
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPendingQueue,
  updateJobStatus,
  hideViolationTier1,
};