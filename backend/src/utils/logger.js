const winston = require('winston');
const path = require('path');

// Define log levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4
};

// Define colors for each level
const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue'
};

// Add colors to winston
winston.addColors(colors);

// Define log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
    winston.format.printf((info) => {
        const { timestamp, level, message, ...extra } = info;
        
        let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
        
        // Add extra fields if they exist
        if (Object.keys(extra).length > 0) {
            log += ` ${JSON.stringify(extra, null, 2)}`;
        }
        
        return log;
    })
);

// Console format for development
const consoleFormat = winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.printf((info) => {
        const { timestamp, level, message, ...extra } = info;
        
        let log = `${timestamp} ${level}: ${message}`;
        
        // Add extra fields if they exist (excluding stack traces for console)
        if (Object.keys(extra).length > 0 && !extra.stack) {
            log += ` ${JSON.stringify(extra)}`;
        }
        
        return log;
    })
);

// Create the logger instance
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),
    levels,
    format: logFormat,
    defaultMeta: { 
        service: 'alpha-knowledge-api',
        environment: process.env.NODE_ENV || 'development'
    },
    transports: [
        // Write all logs with level 'error' and below to error.log
        new winston.transports.File({
            filename: path.join('logs', 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Write all logs with level 'info' and below to combined.log
        new winston.transports.File({
            filename: path.join('logs', 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        
        // Write HTTP logs to separate file
        new winston.transports.File({
            filename: path.join('logs', 'http.log'),
            level: 'http',
            maxsize: 5242880, // 5MB
            maxFiles: 3
        })
    ],
    
    // Handle uncaught exceptions
    exceptionHandlers: [
        new winston.transports.File({
            filename: path.join('logs', 'exceptions.log')
        })
    ],
    
    // Handle unhandled promise rejections
    rejectionHandlers: [
        new winston.transports.File({
            filename: path.join('logs', 'rejections.log')
        })
    ],
    
    // Exit on handled exceptions
    exitOnError: false
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: consoleFormat,
        level: 'debug'
    }));
}

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = 'logs';
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir);
}

// Helper methods
const loggerMethods = {
    /**
     * Log API request
     */
    logRequest: (req, res, responseTime) => {
        logger.http('API Request', {
            method: req.method,
            url: req.originalUrl,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            userId: req.user?.id || 'anonymous',
            statusCode: res.statusCode,
            responseTime: `${responseTime}ms`
        });
    },

    /**
     * Log database operation
     */
    logDatabase: (operation, collection, query = {}, result = {}) => {
        logger.debug('Database Operation', {
            operation,
            collection,
            query: JSON.stringify(query),
            result: typeof result === 'object' ? JSON.stringify(result) : result
        });
    },

    /**
     * Log authentication events
     */
    logAuth: (event, userId, details = {}) => {
        logger.info('Authentication Event', {
            event,
            userId,
            ...details
        });
    },

    /**
     * Log security events
     */
    logSecurity: (event, details = {}) => {
        logger.warn('Security Event', {
            event,
            timestamp: new Date().toISOString(),
            ...details
        });
    },

    /**
     * Log business events
     */
    logBusiness: (event, details = {}) => {
        logger.info('Business Event', {
            event,
            ...details
        });
    },

    /**
     * Log external API calls
     */
    logExternalAPI: (service, endpoint, method, statusCode, responseTime) => {
        logger.info('External API Call', {
            service,
            endpoint,
            method,
            statusCode,
            responseTime: `${responseTime}ms`
        });
    },

    /**
     * Log performance metrics
     */
    logPerformance: (operation, duration, details = {}) => {
        const level = duration > 1000 ? 'warn' : 'info';
        logger[level]('Performance Metric', {
            operation,
            duration: `${duration}ms`,
            ...details
        });
    },

    /**
     * Log user activity
     */
    logActivity: (userId, action, resource, details = {}) => {
        logger.info('User Activity', {
            userId,
            action,
            resource,
            timestamp: new Date().toISOString(),
            ...details
        });
    }
};

// Extend logger with helper methods
Object.assign(logger, loggerMethods);

// Stream for Morgan middleware
logger.stream = {
    write: (message) => {
        logger.http(message.trim());
    }
};

module.exports = logger;
