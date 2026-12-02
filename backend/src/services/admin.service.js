const User = require('../models/user.model');
const ApiError = require('../utils/apiError');
const { hashPassword } = require('../utils/password.util');

const createConsultantAccount = async ({ email, password, full_name }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new ApiError(409, 'Email is already in use');
  }

  const hashedPassword = await hashPassword(password);

  const consultant = await User.create({
    email: normalizedEmail,
    password: hashedPassword,
    full_name: full_name.trim(),
    role: 'CONSULTANT',
    is_active: true,
  });

  return {
    id: consultant.id,
    email: consultant.email,
    full_name: consultant.full_name,
    role: consultant.role,
    is_active: Boolean(consultant.is_active),
  };
};

const getAllUsers = async ({ role, page = 1, limit = 10 }) => {
  const whereClause = {};
  if (role) {
    whereClause.role = role.toUpperCase();
  }

  const offset = (Number(page) - 1) * Number(limit);

  const { rows: users, count: total } = await User.findAndCountAll({
    where: whereClause,
    attributes: { exclude: ['password'] },
    order: [['created_at', 'DESC']],
    offset,
    limit: Number(limit),
  });

  return {
    users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const modifyUserAccount = async (targetUserId, updates, currentAdminId) => {
  if (String(targetUserId) === String(currentAdminId) && updates.is_active === false) {
    throw new ApiError(400, 'Admin cannot deactivate their own account');
  }

  const user = await User.findByPk(targetUserId);
  if (!user) {
    throw new ApiError(404, 'Target user not found');
  }

  const allowedUpdates = {};
  if (updates.full_name !== undefined) allowedUpdates.full_name = updates.full_name.trim();
  if (updates.role !== undefined) allowedUpdates.role = updates.role;
  if (updates.is_active !== undefined) allowedUpdates.is_active = Boolean(updates.is_active);

  await user.update(allowedUpdates);

  const sanitizedUser = user.toJSON();
  delete sanitizedUser.password;
  sanitizedUser.is_active = Boolean(sanitizedUser.is_active);
  return sanitizedUser;
};

module.exports = {
  createConsultantAccount,
  getAllUsers,
  modifyUserAccount,
};