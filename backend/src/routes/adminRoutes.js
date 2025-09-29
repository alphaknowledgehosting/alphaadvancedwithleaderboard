// src/routes/adminRoutes.js
const express = require('express');
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/roleMiddleware');
const { validateRequest, validateObjectId } = require('../middlewares/validateRequest');
const { body, query } = require('express-validator');

const router = express.Router();

// All admin routes require auth + admin
router.use(authMiddleware, adminOnly);

// Create user
router.post(
  '/create-user',
  [
    body('name').isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 chars'),
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 chars'),
    body('role').isIn(['Admin', 'Developer', 'Mentee', 'Student']).withMessage('Invalid role'),
  ],
  validateRequest,
  adminController.createUser
);

// List/search users
router.get(
  '/users',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1-100'),
    query('role').optional().isIn(['Admin', 'Developer', 'Mentee', 'Student']).withMessage('Invalid role filter'),
    query('search').optional().isString().trim(),
    query('sort').optional().isString(),
  ],
  validateRequest,
  adminController.listUsers
);

// Delete user
router.delete(
  '/users/:id',
  validateObjectId('id'),
  adminController.deleteUser
);

module.exports = router;
