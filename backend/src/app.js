const express = require('express');
const cors = require('cors');
const { sendSuccess } = require('./utils/apiResponse');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const path = require('path');
const { BASE_UPLOAD_DIR } = require('./config/storage.config');

const app = express();

// Global middlewares
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve(BASE_UPLOAD_DIR)));

// Safe route mounter: prevents server crash while teammate skeleton files are still empty
const mountRoute = (basePath, modulePath) => {
  try {
    const router = require(modulePath);
    if (typeof router === 'function') {
      app.use(basePath, router);
    }
  } catch (err) {
    console.warn(`[Router] Skipped mounting ${basePath}: ${err.message}`);
  }
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  return sendSuccess(res, 200, 'HireBridge API is running', {
    timestamp: new Date().toISOString(),
  });
});

// Mount all 6 module routes
mountRoute('/api/auth', './routes/auth.route');
mountRoute('/api/home', './routes/home.route');
mountRoute('/api/candidate', './routes/candidate.route');
mountRoute('/api/employer', './routes/employer.route');
mountRoute('/api/moderation', './routes/moderation.route');
mountRoute('/api/admin', './routes/admin.route');

// Error handling middlewares (must be placed last)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;