const express = require('express');
const homeController = require('../controllers/home.controller');

const router = express.Router();

/**
 * Public Home Routes
 */

// GET /api/home/jobs
router.get('/jobs', homeController.getJobs);

module.exports = router;