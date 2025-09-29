const express = require('express');
const announcementController = require('../controllers/announcementController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOnly, studentOrAbove } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { announcementValidation } = require('../utils/validators');

const router = express.Router();

// Bypass any rate limiting for announcement routes
const bypassRateLimit = (req, res, next) => {
    req.skipRateLimit = true; // Flag to skip rate limiting if implemented elsewhere
    next();
};

// Apply bypass to all announcement routes
router.use(bypassRateLimit);

// All routes require authentication
router.use(authMiddleware);

// Student+ routes (ordered correctly - static routes first)
router.get('/unread-count', studentOrAbove, announcementController.getUnreadCount);
router.get('/admin/all', adminOnly, announcementController.getAllAnnouncements);
router.get('/:id', validateObjectId('id'), studentOrAbove, announcementController.getAnnouncement);
router.get('/', studentOrAbove, announcementController.getAnnouncements);
router.post('/:id/read', validateObjectId('id'), studentOrAbove, announcementController.markAsRead);

// Admin only routes
router.post('/', adminOnly, announcementValidation, validateRequest, announcementController.createAnnouncement);
router.patch('/:id', validateObjectId('id'), adminOnly, validateRequest, announcementController.updateAnnouncement);
router.delete('/:id', validateObjectId('id'), adminOnly, announcementController.deleteAnnouncement);

module.exports = router;
