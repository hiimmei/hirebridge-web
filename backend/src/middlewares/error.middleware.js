const ApiError = require('../utils/apiError');

// Catch unknown routes (404)
const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Centralized error handler returning the frozen JSON error contract (MySQL / Sequelize)
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Handle Sequelize duplicate unique constraint (e.g., duplicate email in MySQL)
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    const duplicateField = err.errors?.[0]?.path || 'field';
    message = `Duplicate value for ${duplicateField}`;
  }

  // Handle Sequelize model validation error
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = 'Database validation failed';
    errors = err.errors.map((e) => e.message);
  }

  // Handle invalid MySQL data type or foreign key constraint error
  if (
    err.name === 'SequelizeDatabaseError' ||
    err.name === 'SequelizeForeignKeyConstraintError'
  ) {
    statusCode = 400;
    message = 'Invalid database query or reference constraint';
  }

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    console.error('[Server Error]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = { notFoundHandler, errorHandler };