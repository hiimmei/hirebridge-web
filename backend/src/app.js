const express = require('express');
const cors = require('cors');
const { sendSuccess } = require('./utils/apiResponse');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();

// Trust proxy so req.ip / protocol headers work properly behind Railway & Vercel proxies
app.set('trust proxy', 1);

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser / server-to-server requests (curl, Postman, health checks)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.trim().replace(/\/+$/, '');

    const isLocalhost =
      normalizedOrigin.startsWith('http://localhost:') ||
      normalizedOrigin.startsWith('http://127.0.0.1:');

    const isExplicitlyAllowed = allowedOrigins.includes(normalizedOrigin);
    const isVercelDeployment = normalizedOrigin.endsWith('.vercel.app');

    if (isLocalhost || isExplicitlyAllowed || isVercelDeployment) {
      return callback(null, true);
    }

    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

// Global middlewares
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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