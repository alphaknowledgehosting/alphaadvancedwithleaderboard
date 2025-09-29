const express = require('express');
const editorialController = require('../controllers/editorialController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOrDeveloper, studentOrAbove } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { editorialValidation } = require('../utils/validators');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public routes (authenticated users)
router.get('/problem/:problemId', 
    validateObjectId('problemId'), 
    editorialController.getEditorialsByProblem
);

router.get('/:id', 
    validateObjectId('id'), 
    editorialController.getEditorial
);

// Student+ routes
router.post('/:id/like', 
    validateObjectId('id'), 
    studentOrAbove,
    editorialController.toggleLike
);

// Admin/Developer routes
router.post('/problem/:problemId', 
    validateObjectId('problemId'), 
    adminOrDeveloper, 
    editorialValidation, 
    validateRequest, 
    editorialController.createEditorial
);

router.patch('/:id', 
    validateObjectId('id'), 
    validateRequest, 
    editorialController.updateEditorial
);

router.delete('/:id', 
    validateObjectId('id'), 
    editorialController.deleteEditorial
);

module.exports = router;
