const express = require('express');
const moderationController = require('../controllers/moderation.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

const router = express.Router();

// Protect all moderation endpoints: requires valid JWT + CONSULTANT role
router.use(authenticate, authorizeRoles('CONSULTANT'));

// Phase 1: Pending queue & job moderation
router.get('/pending', moderationController.getPendingQueue);
router.patch('/jobs/:id/status', moderationController.updateJobStatus);

module.exports = router;