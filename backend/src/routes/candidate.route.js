const express = require('express');

const candidateController = require('../controllers/candidate.controller');

const {
  authenticate,
} = require('../middlewares/auth.middleware');

const {
  authorizeRoles,
} = require('../middlewares/rbac.middleware');

const router = express.Router();

/**
 * GET /api/candidate/profile
 *
 * Retrieve the authenticated candidate's profile.
 * Access: CANDIDATE only.
 */
router.get(
  '/profile',
  authenticate,
  authorizeRoles('CANDIDATE'),
  candidateController.getProfile
);

/**
 * PUT /api/candidate/profile
 *
 * Update the authenticated candidate's profile.
 * Access: CANDIDATE only.
 */
router.put(
  '/profile',
  authenticate,
  authorizeRoles('CANDIDATE'),
  candidateController.updateProfile
);

router.get('/saved-jobs', authenticate, authorizeRoles('CANDIDATE'), candidateController.getSavedJobs);
router.post('/saved-jobs/:jobId', authenticate, authorizeRoles('CANDIDATE'), candidateController.saveJob);
router.delete('/saved-jobs/:jobId', authenticate, authorizeRoles('CANDIDATE'), candidateController.unsaveJob);

module.exports = router;