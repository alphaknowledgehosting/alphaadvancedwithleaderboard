const express = require('express');
const submissionController = require('../controllers/submissionController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOrDeveloper, studentOrAbove } = require('../middlewares/roleMiddleware');
const { validateObjectId } = require('../middlewares/validateRequest');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Student+ routes
router.get('/my-submissions', studentOrAbove, submissionController.getUserSubmissions);
router.get('/stats', studentOrAbove, submissionController.getSubmissionStats);
router.get('/:id', validateObjectId('id'), studentOrAbove, submissionController.getSubmission);
router.delete('/:id', validateObjectId('id'), submissionController.deleteSubmission);

// Admin/Developer/Mentee routes
router.get('/', adminOrDeveloper, submissionController.getAllSubmissions);

module.exports = router;
