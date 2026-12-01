const express = require('express');
const router = express.Router();
const {
  register,
  verifyEmailOtp,
  login,
  verifyLoginOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  logout,
  getMe,
  checkSmtpStatus,
  testEmailDelivery,
  guestSession,
  getGuestMe,
  getGuestDemoContent,
} = require('../controllers/authController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');

const emailField = body('email')
  .trim()
  .isEmail()
  .withMessage('Valid email required')
  .customSanitizer((val) => String(val).toLowerCase().trim());

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  emailField,
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  validate,
];

const loginValidation = [
  emailField,
  body('password').notEmpty().withMessage('Password required'),
  validate,
];

const verifyEmailOtpValidation = [
  emailField,
  body('otp').isLength({ min: 6, max: 6 }).isNumeric().withMessage('6-digit verification code required'),
  validate,
];

const verifyLoginOtpValidation = [
  emailField,
  body('otp').isLength({ min: 6, max: 6 }).isNumeric().withMessage('6-digit verification code required'),
  validate,
];

router.post('/register', registerValidation, register);
router.post('/verify-email-otp', verifyEmailOtpValidation, verifyEmailOtp);
router.post('/login', loginValidation, login);
router.post('/verify-login-otp', verifyLoginOtpValidation, verifyLoginOtp);
router.post('/resend-otp', emailField, validate, resendOtp);
router.post('/forgot-password', emailField, validate, forgotPassword);
router.post('/reset-password', emailField, body('otp').isLength({ min: 6, max: 6 }), body('password').isLength({ min: 8 }), validate, resetPassword);
router.post('/guest', guestSession);
router.get('/guest-me', optionalAuth, getGuestMe);
router.get('/guest-demo', optionalAuth, getGuestDemoContent);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.get('/smtp-status', checkSmtpStatus);
router.post('/test-email', protect, authorize('admin'), body('email').trim().isEmail(), validate, testEmailDelivery);

module.exports = router;
