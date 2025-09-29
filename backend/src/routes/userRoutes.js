const express = require('express');
const multer = require('multer');
const userController = require('../controllers/userController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { validateRequest, validateFileUpload, validateObjectId } = require('../middlewares/validateRequest');
const { uploadLimiter } = require('../middlewares/rateLimiter');
const { profileValidation } = require('../utils/validators');
const { body } = require('express-validator');

const router = express.Router();

// Multer configuration for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// All routes require authentication
router.use(authMiddleware);

// Profile routes
router.patch('/profile', profileValidation, validateRequest, userController.updateProfile);
router.post('/avatar', uploadLimiter, upload.single('avatar'), 
    validateFileUpload({ allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif'] }),
    userController.uploadAvatar
);

// Password change
router.patch('/change-password', [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], validateRequest, userController.changePassword);

// Account deletion
router.delete('/delete', [
    body('password').notEmpty().withMessage('Password is required')
], validateRequest, userController.deleteAccount);

// User statistics
router.get('/stats', userController.getStats);

// Batch operations
router.get('/batches', userController.getBatches);
router.post('/batch/join/:token', userController.joinBatch);

// Preferences
router.patch('/preferences', [
    body('theme').optional().isIn(['light', 'dark']).withMessage('Invalid theme'),
    body('notifications').optional().isBoolean().withMessage('Notifications must be boolean')
], validateRequest, userController.updatePreferences);

module.exports = router;
