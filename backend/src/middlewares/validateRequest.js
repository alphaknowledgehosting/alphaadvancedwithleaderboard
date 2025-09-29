const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => ({
            field: error.path,
            message: error.msg,
            value: error.value
        }));

        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errorMessages
        });
    }
    
    next();
};

// Custom validation middleware for specific cases
const validateObjectId = (paramName = 'id') => {
    return (req, res, next) => {
        const id = req.params[paramName];
        const objectIdRegex = /^[0-9a-fA-F]{24}$/;
        
        if (!objectIdRegex.test(id)) {
            return res.status(400).json({
                success: false,
                message: `Invalid ${paramName} format`
            });
        }
        
        next();
    };
};

const validateFileUpload = (options = {}) => {
    const {
        allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif'],
        maxSize = 5 * 1024 * 1024, // 5MB
        required = true
    } = options;

    return (req, res, next) => {
        if (!req.file && required) {
            return res.status(400).json({
                success: false,
                message: 'File is required'
            });
        }

        if (req.file) {
            if (!allowedMimeTypes.includes(req.file.mimetype)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid file type. Allowed: ${allowedMimeTypes.join(', ')}`
                });
            }

            if (req.file.size > maxSize) {
                return res.status(400).json({
                    success: false,
                    message: `File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`
                });
            }
        }

        next();
    };
};

module.exports = {
    validateRequest,
    validateObjectId,
    validateFileUpload
};
