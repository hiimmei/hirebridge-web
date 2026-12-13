const express = require('express');
const router = express.Router();
const moderationController = require('../controllers/moderation.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

router.use(authenticate, authorizeRoles('CONSULTANT'));

router.get('/pending', moderationController.getPendingQueue);
router.patch('/jobs/:id/status', moderationController.updateJobStatus);
router.post('/hide', moderationController.hideViolationTier1);

module.exports = router;