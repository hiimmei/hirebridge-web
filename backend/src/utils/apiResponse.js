/**
 * Standardize all successful HTTP JSON responses across the team
 * Contract: { success: true, message: string, data: any }
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

module.exports = { sendSuccess };