const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');
const {
  validateCreateConsultant,
  validateUpdateUser,
} = require('../middlewares/validate.middleware');

// All endpoints under /api/admin require a valid JWT and ADMIN role
router.use(authenticate, authorizeRoles('ADMIN'));

router.post('/consultants', validateCreateConsultant, adminController.createConsultant);
router.get('/users', adminController.getUsers);
router.patch('/users/:id', validateUpdateUser, adminController.updateUser);

module.exports = router;