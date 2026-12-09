const express = require('express');
const homeController = require('../controllers/home.controller');

const router = express.Router();

/**
 * Public Home Routes
 */

// GET /api/home/jobs
router.get('/jobs', homeController.getJobs);

// GET /api/home/jobs/:id
router.get('/jobs/:id', homeController.getJobDetail);

// GET /api/home/companies/:id
router.get('/companies/:id', homeController.getCompanyDetail);

module.exports = router;