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

module.exports = router;