const User = require('../models/user.model');
const ApiError = require('../utils/apiError');
const { hashPassword, comparePassword } = require('../utils/password.util');
const { generateToken } = require('../utils/jwt.util');

const registerUser = async ({ email, password, full_name, role }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const hashedPassword = await hashPassword(password);

  const newUser = await User.create({
    email: normalizedEmail,
    password: hashedPassword,
    full_name: full_name.trim(),
    role,
    is_active: true,
  });

  try {
    if (role === 'CANDIDATE') {
      const CandidateProfile = require('../models/candidateProfile.model');
      await CandidateProfile.create({ user_id: newUser.id });
    } else if (role === 'EMPLOYER') {
      const Company = require('../models/company.model');
      await Company.create({ owner_id: newUser.id, name: `${full_name.trim()}'s Company` });
    }
  } catch (profileErr) {
    console.warn(`[Auth] Auto-profile init skipped: ${profileErr.message}`);
  }

  const token = generateToken({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
  });

  return {
    accessToken: token,
    user: {
      id: newUser.id,
      email: newUser.email,
      full_name: newUser.full_name,
      role: newUser.role,
    },
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.is_active === false || user.status === 'HIDDEN_TIER1') {
    throw new ApiError(403, 'Account is locked or suspended. Please contact support.');
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    accessToken: token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
  };
};

const getCurrentUserProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUserProfile,
};