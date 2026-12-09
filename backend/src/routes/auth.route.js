const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validateRegister, validateLogin } = require('../middlewares/validate.middleware');

// Public routes
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);

// Protected route for any authenticated role (CANDIDATE, EMPLOYER, CONSULTANT, ADMIN)
router.get('/me', authenticate, authController.getMe);

module.exports = router;