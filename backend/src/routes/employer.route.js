const express = require('express');
const employerController = require('../controllers/employer.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

const router = express.Router();

// Protect all employer endpoints: requires valid JWT + EMPLOYER role
router.use(authenticate, authorizeRoles('EMPLOYER'));

// Phase 1: Company profile (basic text)
router.get('/company', employerController.getMyCompany);
router.put('/company', employerController.upsertMyCompany);

// Phase 1: Job postings (mandatory salary range, default PENDING)
router.post('/jobs', employerController.createJob);
router.get('/jobs', employerController.listMyJobs);

module.exports = router;