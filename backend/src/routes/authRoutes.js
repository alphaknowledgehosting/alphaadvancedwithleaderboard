const express = require('express');
const passport = require('passport');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { validateRequest } = require('../middlewares/validateRequest');
const { authLimiter, otpLimiter } = require('../middlewares/rateLimiter');
const {
    registerValidation,
    loginValidation,
    otpValidation,
    resetPasswordValidation
} = require('../utils/validators');

const router = express.Router();

// Local Authentication Routes (Public)
router.post('/register', authLimiter, registerValidation, validateRequest, authController.register);
router.post('/verify-otp', authLimiter, otpValidation, validateRequest, authController.verifyOTP);
router.post('/login', authLimiter, loginValidation, validateRequest, authController.login);
router.post('/forgot-password', authLimiter, otpLimiter, validateRequest, authController.forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidation, validateRequest, authController.resetPassword);
router.post('/resend-otp', otpLimiter, validateRequest, authController.resendOTP);

// Google OAuth Routes (Public)
router.get('/google', 
    authLimiter, // Rate limit OAuth requests too
    passport.authenticate('google', { 
        scope: ['profile', 'email'],
        session: false // We're using JWT tokens, not sessions
    })
);

router.get('/google/callback',
    authLimiter,
    passport.authenticate('google', { 
        failureRedirect: '/api/auth/google/failure',
        session: false 
    }),
    authController.googleAuthSuccess
);

router.get('/google/failure', authController.googleAuthFailure);

// Protected Routes
router.get('/me', authMiddleware, authController.getProfile);
router.post('/logout', authMiddleware, authController.logout);

// Additional protected route for profile updates (if needed)
// router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;
