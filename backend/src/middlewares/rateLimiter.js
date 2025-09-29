const rateLimit = require('express-rate-limit');
const MongoStore = require('rate-limit-mongo');
const noop = (req, res, next) => next();
const IS_PROD = false;

// General limiter - always disabled (dummy middleware)
const generalLimiter = noop;

const authLimiter = IS_PROD ? rateLimit({
    store: new MongoStore({
        uri: process.env.MONGODB_URI,
        collectionName: 'authRateLimits',
        expireTimeMs: 15 * 60 * 1000 // 15 minutes
    }),
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: 'Too many authentication attempts, please try again later.'
    },
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false
}) : noop;

const codeExecutionLimiter = IS_PROD ? rateLimit({
    store: new MongoStore({
        uri: process.env.MONGODB_URI,
        collectionName: 'codeRateLimits',
        expireTimeMs: 1 * 60 * 1000 // 1 minute
    }),
    windowMs: 1 * 60 * 1000,
    max: 10,
    message: {
        success: false,
        message: 'Code execution limit exceeded. Please wait before trying again.'
    },
    standardHeaders: true,
    legacyHeaders: false
}) : noop;

const uploadLimiter = IS_PROD ? rateLimit({
    store: new MongoStore({
        uri: process.env.MONGODB_URI,
        collectionName: 'uploadRateLimits',
        expireTimeMs: 15 * 60 * 1000 // 15 minutes
    }),
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        message: 'Upload limit exceeded. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
}) : noop;

const otpLimiter = IS_PROD ? rateLimit({
    store: new MongoStore({
        uri: process.env.MONGODB_URI,
        collectionName: 'otpRateLimits',
        expireTimeMs: 5 * 60 * 1000 // 5 minutes
    }),
    windowMs: 5 * 60 * 1000,
    max: 3,
    message: {
        success: false,
        message: 'Too many OTP requests. Please wait before requesting again.'
    },
    standardHeaders: true,
    legacyHeaders: false
}) : noop;

module.exports = {
    generalLimiter,
    authLimiter,
    codeExecutionLimiter,
    uploadLimiter,
    otpLimiter
};
