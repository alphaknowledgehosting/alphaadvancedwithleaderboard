const { body, param, query } = require('express-validator');

// Common validators
const email = body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email');

const password = body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number');

const name = body('name')
    .isLength({ min: 2, max: 50 })
    .trim()
    .withMessage('Name must be between 2 and 50 characters');

const objectId = (field, location = 'param') => {
    const validator = location === 'param' ? param(field) : 
                     location === 'body' ? body(field) : query(field);
    
    return validator
        .isMongoId()
        .withMessage(`Invalid ${field} format`);
};

// Auth validators
const registerValidation = [
    name,
    email,
    password,
    body('role')
        .optional()
        .isIn(['Student', 'Mentee', 'Developer', 'Admin'])
        .withMessage('Invalid role')
];

const loginValidation = [
    email,
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

const otpValidation = [
    email,
    body('otp')
        .isLength({ min: 6, max: 6 })
        .isNumeric()
        .withMessage('OTP must be 6 digits')
];

const resetPasswordValidation = [
    email,
    body('otp')
        .isLength({ min: 6, max: 6 })
        .isNumeric()
        .withMessage('OTP must be 6 digits'),
    body('newPassword')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];


// Course validators
const courseValidation = [
    body('title')
        .isLength({ min: 3, max: 100 })
        .trim()
        .withMessage('Course title must be between 3 and 100 characters'),
    body('description')
        .isLength({ min: 10, max: 1000 })
        .trim()
        .withMessage('Course description must be between 10 and 1000 characters'),
    body('category')
        .optional()
        .isIn(['Data Structures', 'Algorithms', 'System Design', 'Web Development', 'Database', 'Other'])
        .withMessage('Invalid category'),
    body('difficulty')
        .optional()
        .isIn(['Beginner', 'Intermediate', 'Advanced'])
        .withMessage('Invalid difficulty level')
];

// Section validators
const sectionValidation = [
    body('title')
        .isLength({ min: 3, max: 100 })
        .trim()
        .withMessage('Section title must be between 3 and 100 characters'),
    body('description')
        .optional()
        .isLength({ max: 500 })
        .trim()
        .withMessage('Section description must not exceed 500 characters'),
    body('order')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Order must be a non-negative integer')
];

// Problem validators
const problemValidation = [
    body('title')
        .isLength({ min: 3, max: 200 })
        .trim()
        .withMessage('Problem title must be between 3 and 200 characters'),
    body('statement')
        .isLength({ min: 20 })
        .trim()
        .withMessage('Problem statement must be at least 20 characters'),
    body('difficulty')
        .isIn(['Easy', 'Medium', 'Hard'])
        .withMessage('Difficulty must be Easy, Medium, or Hard'),
    body('tags')
        .optional()
        .isArray()
        .withMessage('Tags must be an array'),
    body('testCases')
        .isArray({ min: 1 })
        .withMessage('At least one test case is required'),
    body('testCases.*.input')
        .notEmpty()
        .withMessage('Test case input is required'),
    body('testCases.*.expectedOutput')
        .notEmpty()
        .withMessage('Test case expected output is required')
];

// Submission validators
const submissionValidation = [
    body('code')
        .isLength({ min: 1 })
        .trim()
        .withMessage('Code is required'),
    body('language')
        .isIn(['javascript', 'python', 'java', 'cpp', 'c', 'go'])
        .withMessage('Invalid programming language')
];

// Note validators
const noteValidation = [
    body('content')
        .isLength({ min: 1, max: 5000 })
        .trim()
        .withMessage('Note content must be between 1 and 5000 characters'),
    body('title')
        .optional()
        .isLength({ max: 100 })
        .trim()
        .withMessage('Note title must not exceed 100 characters'),
    body('color')
        .optional()
        .isIn(['yellow', 'green', 'blue', 'pink', 'purple', 'orange'])
        .withMessage('Invalid note color')
];

// Batch validators
const batchValidation = [
    body('name')
        .isLength({ min: 3, max: 100 })
        .trim()
        .withMessage('Batch name must be between 3 and 100 characters'),
    body('description')
        .optional()
        .isLength({ max: 500 })
        .trim()
        .withMessage('Batch description must not exceed 500 characters'),
    body('maxStudents')
        .optional()
        .isInt({ min: 1, max: 1000 })
        .withMessage('Max students must be between 1 and 1000')
];

// Editorial validators
const editorialValidation = [
    body('title')
        .isLength({ min: 3, max: 100 })
        .trim()
        .withMessage('Editorial title must be between 3 and 100 characters'),
    body('content')
        .isLength({ min: 20 })
        .trim()
        .withMessage('Editorial content must be at least 20 characters'),
    body('githubLink')
        .optional()
        .isURL()
        .matches(/github\.com/)
        .withMessage('Invalid GitHub URL'),
    body('youtubeLinks')
        .optional()
        .isArray()
        .withMessage('YouTube links must be an array'),
    body('youtubeLinks.*.url')
        .optional()
        .isURL()
        .matches(/(youtube\.com|youtu\.be)/)
        .withMessage('Invalid YouTube URL')
];

// Announcement validators
const announcementValidation = [
    body('title')
        .isLength({ min: 3, max: 200 })
        .trim()
        .withMessage('Announcement title must be between 3 and 200 characters'),
    body('message')
        .isLength({ min: 10, max: 2000 })
        .trim()
        .withMessage('Announcement message must be between 10 and 2000 characters'),
    body('type')
        .optional()
        .isIn(['info', 'warning', 'success', 'error'])
        .withMessage('Invalid announcement type'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'urgent'])
        .withMessage('Invalid priority level')
];

// Profile validators
const profileValidation = [
    body('name')
        .optional()
        .isLength({ min: 2, max: 50 })
        .trim()
        .withMessage('Name must be between 2 and 50 characters'),
    body('bio')
        .optional()
        .isLength({ max: 500 })
        .trim()
        .withMessage('Bio must not exceed 500 characters'),
    body('college')
        .optional()
        .isLength({ max: 100 })
        .trim()
        .withMessage('College name must not exceed 100 characters'),
    body('year')
        .optional()
        .isInt({ min: 1, max: 8 })
        .withMessage('Year must be between 1 and 8'),
    body('github')
        .optional()
        .isURL()
        .matches(/github\.com/)
        .withMessage('Invalid GitHub URL'),
    body('linkedin')
        .optional()
        .isURL()
        .matches(/linkedin\.com/)
        .withMessage('Invalid LinkedIn URL')
];

module.exports = {
    registerValidation,
    loginValidation,
    otpValidation,
    resetPasswordValidation,
    courseValidation,
    sectionValidation,
    problemValidation,
    submissionValidation,
    noteValidation,
    batchValidation,
    editorialValidation,
    announcementValidation,
    profileValidation,
    objectId
};
