const express = require('express');
const sectionController = require('../controllers/sectionController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOnly, adminOrDeveloper } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { sectionValidation } = require('../utils/validators');
const { body } = require('express-validator');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public routes (with authentication)
router.get('/course/:courseId', validateObjectId('courseId'), sectionController.getSectionsByCourse);
router.get('/:id', validateObjectId('id'), sectionController.getSection);

// Admin/Developer routes
router.post('/course/:courseId', 
    validateObjectId('courseId'), 
    adminOrDeveloper, 
    sectionValidation, 
    validateRequest, 
    sectionController.createSection
);

router.patch('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    validateRequest, 
    sectionController.updateSection
);

router.delete('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    sectionController.deleteSection
);

// Section management
router.post('/course/:courseId/reorder', 
    validateObjectId('courseId'), 
    adminOrDeveloper,
    [body('sectionIds').isArray().withMessage('Section IDs must be an array')],
    validateRequest,
    sectionController.reorderSections
);

module.exports = router;
