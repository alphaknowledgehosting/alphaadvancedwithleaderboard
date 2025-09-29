const express = require('express');
const problemController = require('../controllers/problemController');
const { authMiddleware, optionalAuth } = require('../middlewares/authMiddleware');
const { adminOrDeveloper, studentOrAbove } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { codeExecutionLimiter } = require('../middlewares/rateLimiter');
const { problemValidation, submissionValidation } = require('../utils/validators');

const router = express.Router();

// Public routes (with optional auth)
router.get('/', optionalAuth, problemController.getProblems);
router.get('/:id', validateObjectId('id'), optionalAuth, problemController.getProblem);


// Routes requiring authentication
router.use(authMiddleware);
// Add this route to your problem routes file
router.post('/submissions/by-problems', studentOrAbove, problemController.getUserSubmissionsByProblems);
// Code execution
router.post('/execute', 
    codeExecutionLimiter, 
    submissionValidation, 
    validateRequest, 
    problemController.executeCode
);

// Student+ routes
router.post('/:id/submit', 
    validateObjectId('id'), 
    studentOrAbove,
    submissionValidation, 
    validateRequest, 
    problemController.submitSolution
);

router.post('/:id/hint', 
    validateObjectId('id'), 
    studentOrAbove,
    validateRequest, 
    problemController.getHint
);

router.get('/:id/submissions', 
    validateObjectId('id'), 
    studentOrAbove,
    problemController.getSubmissions
);

// Admin/Developer routes
router.post('/', 
    adminOrDeveloper, 
    problemValidation, 
    validateRequest, 
    problemController.createProblem
);

router.patch('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    validateRequest, 
    problemController.updateProblem
);

router.delete('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    problemController.deleteProblem
);

module.exports = router;
