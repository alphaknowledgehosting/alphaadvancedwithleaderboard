const express = require('express');
const subSectionController = require('../controllers/subSectionController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOrDeveloper } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { sectionValidation } = require('../utils/validators');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public routes
router.get('/section/:sectionId', validateObjectId('sectionId'), subSectionController.getSubSectionsBySection);

// Admin/Developer routes
router.post('/section/:sectionId', 
    validateObjectId('sectionId'), 
    adminOrDeveloper, 
    sectionValidation, 
    validateRequest, 
    subSectionController.createSubSection
);

router.patch('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    validateRequest, 
    subSectionController.updateSubSection
);

router.delete('/:id', 
    validateObjectId('id'), 
    adminOrDeveloper, 
    subSectionController.deleteSubSection
);

module.exports = router;
