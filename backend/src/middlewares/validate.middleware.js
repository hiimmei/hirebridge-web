const ApiError = require('../utils/apiError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLIC_REGISTER_ROLES = ['CANDIDATE', 'EMPLOYER'];
const ALL_ROLES = ['CANDIDATE', 'EMPLOYER', 'CONSULTANT', 'ADMIN'];

const validateRegister = (req, res, next) => {
  const { email, password, full_name, role } = req.body;
  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Valid email is required');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  if (!full_name || !full_name.trim()) {
    errors.push('Full name (full_name) is required');
  }
  if (!role || !PUBLIC_REGISTER_ROLES.includes(role)) {
    errors.push("Role must be either 'CANDIDATE' or 'EMPLOYER'");
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid registration payload', errors));
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Valid email is required');
  }
  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid login payload', errors));
  }
  next();
};

const validateCreateConsultant = (req, res, next) => {
  const { email, password, full_name } = req.body;
  const errors = [];

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Valid email is required');
  }
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  if (!full_name || !full_name.trim()) {
    errors.push('Full name (full_name) is required');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid consultant creation payload', errors));
  }
  next();
};

const validateUpdateUser = (req, res, next) => {
  const { role, is_active } = req.body;
  const errors = [];

  if (role !== undefined && !ALL_ROLES.includes(role)) {
    errors.push(`Role must be one of: ${ALL_ROLES.join(', ')}`);
  }
  if (is_active !== undefined && typeof is_active !== 'boolean') {
    errors.push('is_active must be a boolean (true or false)');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid user update payload', errors));
  }
  next();
};

const validateJobSalaryRange = (req, res, next) => {
  const { salary_min, salary_max } = req.body;
  const errors = [];

  if (salary_min === undefined || salary_min === null || Number.isNaN(Number(salary_min))) {
    errors.push('salary_min is required and must be a valid number');
  }
  if (salary_max === undefined || salary_max === null || Number.isNaN(Number(salary_max))) {
    errors.push('salary_max is required and must be a valid number');
  }
  if (errors.length === 0 && Number(salary_min) > Number(salary_max)) {
    errors.push('salary_min must be less than or equal to salary_max');
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Invalid job salary range', errors));
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateCreateConsultant,
  validateUpdateUser,
  validateJobSalaryRange,
};