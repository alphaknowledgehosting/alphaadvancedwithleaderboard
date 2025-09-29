const express = require('express');
const noteController = require('../controllers/noteController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { studentOrAbove } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { noteValidation } = require('../utils/validators');

const router = express.Router();

// All routes require authentication and student+ role
router.use(authMiddleware, studentOrAbove);

// Note CRUD operations
router.get('/', noteController.getUserNotes);
router.get('/stats', noteController.getNotesStats);
router.get('/problem/:problemId', validateObjectId('problemId'), noteController.getNoteByProblem);
router.post('/problem/:problemId', 
    validateObjectId('problemId'), 
    noteValidation, 
    validateRequest, 
    noteController.createOrUpdateNote
);
router.delete('/:id', validateObjectId('id'), noteController.deleteNote);

module.exports = router;
