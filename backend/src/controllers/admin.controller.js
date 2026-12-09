const adminService = require('../services/admin.service');
const { sendSuccess } = require('../utils/apiResponse');

const createConsultant = async (req, res, next) => {
  try {
    const consultant = await adminService.createConsultantAccount(req.body);
    return sendSuccess(res, 201, 'Consultant account created successfully', { consultant });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const result = await adminService.getAllUsers(req.query);
    return sendSuccess(res, 200, 'Users retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const updatedUser = await adminService.modifyUserAccount(
      req.params.id,
      req.body,
      req.user.id
    );
    return sendSuccess(res, 200, 'User updated successfully', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createConsultant,
  getUsers,
  updateUser,
};