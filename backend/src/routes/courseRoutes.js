const express = require('express');
const multer = require('multer');
const courseController = require('../controllers/courseController');
const { authMiddleware, optionalAuth } = require('../middlewares/authMiddleware');
const { adminOnly, adminOrDeveloper } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId, validateFileUpload } = require('../middlewares/validateRequest');
const { uploadLimiter } = require('../middlewares/rateLimiter');
const { courseValidation } = require('../utils/validators');
const { body } = require('express-validator');

const router = express.Router();

// Multer configuration
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Public routes (with optional auth for personalization)
router.get('/', optionalAuth, courseController.getCourses);
router.get('/:id', validateObjectId('id'), optionalAuth, courseController.getCourse);

// Protected routes
router.use(authMiddleware);

// Admin only routes
router.post('/', adminOnly, courseValidation, validateRequest, courseController.createCourse);
router.patch('/:id', validateObjectId('id'), adminOnly, validateRequest, courseController.updateCourse);
router.delete('/:id', validateObjectId('id'), adminOnly, courseController.deleteCourse);

// File upload routes
router.post('/:id/cover-image', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    uploadLimiter, 
    upload.single('coverImage'),
    validateFileUpload({ allowedMimeTypes: ['image/jpeg', 'image/png'] }),
    courseController.uploadCoverImage
);

// Course management
router.post('/:id/enroll', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    [body('studentId').isMongoId().withMessage('Invalid student ID')], 
    validateRequest, 
    courseController.enrollStudent
);

// Statistics
router.get('/:id/stats', validateObjectId('id'), adminOrDeveloper, courseController.getCourseStats);

module.exports = router;
