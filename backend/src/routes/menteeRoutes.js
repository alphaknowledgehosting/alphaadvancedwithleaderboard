const express = require('express');
const menteeController = require('../controllers/menteeController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { menteeOnly } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { batchValidation } = require('../utils/validators');
const { body } = require('express-validator');

const router = express.Router();
// Add this BEFORE your authMiddleware (if you want batch preview to be public):
router.get('/info/:token', async (req, res, next) => {
  try {
    const { token } = req.params;
    const batch = await MenteeBatch.findOne({ joinToken: token })
      .populate('menteeId', 'name avatar')
      .populate('courses', 'title');
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }
    // Optionally filter out students for public preview.
    res.json({
      success: true,
      data: {
        batch: {
          _id: batch._id,
          name: batch.name,
          description: batch.description,
          maxStudents: batch.maxStudents,
          courses: batch.courses,
          menteeId: batch.menteeId,
          students: undefined,
          settings: batch.settings,
          createdAt: batch.createdAt,
          expiresAt: batch.expiresAt,
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

// All routes require authentication and mentee role
router.use(authMiddleware, menteeOnly);

// Batch management
router.get('/batches', menteeController.getBatches);
router.post('/batches', batchValidation, validateRequest, menteeController.createBatch);

router.get('/batches/:id', validateObjectId('id'), menteeController.getBatch);
router.patch('/batches/:id', validateObjectId('id'), validateRequest, menteeController.updateBatch);
router.delete('/batches/:id', validateObjectId('id'), menteeController.deleteBatch);

// Batch students and progress
router.get('/batches/:id/students', validateObjectId('id'), menteeController.getBatchStudents);
router.get('/batches/:id/progress', validateObjectId('id'), menteeController.getBatchProgress);

// Batch join link management
router.get('/batches/:id/join-link', validateObjectId('id'), menteeController.getJoinLink);
router.post('/batches/:id/refresh-link', validateObjectId('id'), menteeController.refreshJoinLink);

// Student management
router.delete('/batches/:id/students/:studentId', 
    validateObjectId('id'), 
    validateObjectId('studentId'), 
    menteeController.removeStudent
);

// Invitations
router.post('/batches/:id/invite', 
    validateObjectId('id'),
    [body('emails').isArray().withMessage('Emails must be an array')],
    validateRequest,
    menteeController.sendInvitations
);

module.exports = router;
