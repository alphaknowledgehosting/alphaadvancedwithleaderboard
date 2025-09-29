// routes/xpRoutes.js
const express = require('express');
const xpController = require('../controllers/xpController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOrDeveloper, studentOrAbove } = require('../middlewares/roleMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public authenticated routes
router.get('/leaderboard', xpController.getLeaderboard);

// Student+ routes
router.get('/history', studentOrAbove, xpController.getXPHistory);
router.get('/stats', studentOrAbove, xpController.getXPStats);
router.get('/analytics/:period?', studentOrAbove, xpController.getXPAnalytics);

// Admin/Developer routes
router.get('/global-stats', adminOrDeveloper, xpController.getGlobalXPStats);

module.exports = router;
