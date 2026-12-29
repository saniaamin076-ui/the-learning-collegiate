const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/csrf', authController.getCsrf);
router.post('/login', authLimiter, authController.login);
router.post('/logout', authController.logout);
router.post('/activate', authLimiter, authController.activateAccount);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authController.resetPassword);
router.get('/me', requireAuth, authController.me);

module.exports = router;

