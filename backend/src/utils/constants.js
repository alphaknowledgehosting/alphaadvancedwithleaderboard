// User roles
const USER_ROLES = {
    ADMIN: 'Admin',
    DEVELOPER: 'Developer',
    MENTEE: 'Mentee',
    STUDENT: 'Student'
};

// Problem difficulties
const PROBLEM_DIFFICULTIES = {
    EASY: 'Easy',
    MEDIUM: 'Medium',
    HARD: 'Hard'
};

// Course categories
const COURSE_CATEGORIES = {
    DATA_STRUCTURES: 'Data Structures',
    ALGORITHMS: 'Algorithms',
    SYSTEM_DESIGN: 'System Design',
    WEB_DEVELOPMENT: 'Web Development',
    DATABASE: 'Database',
    OTHER: 'Other'
};

// Course difficulty levels
const COURSE_DIFFICULTIES = {
    BEGINNER: 'Beginner',
    INTERMEDIATE: 'Intermediate',
    ADVANCED: 'Advanced'
};

// Submission verdicts
const SUBMISSION_VERDICTS = {
    ACCEPTED: 'Accepted',
    WRONG_ANSWER: 'Wrong Answer',
    TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
    MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
    RUNTIME_ERROR: 'Runtime Error',
    COMPILATION_ERROR: 'Compilation Error',
    PENDING: 'Pending'
};

// XP log types
const XP_TYPES = {
    PROBLEM_SOLVED: 'problem_solved',
    HINT_USED: 'hint_used',
    BONUS: 'bonus',
    PENALTY: 'penalty',
    ACHIEVEMENT: 'achievement'
};

// Announcement types
const ANNOUNCEMENT_TYPES = {
    INFO: 'info',
    WARNING: 'warning',
    SUCCESS: 'success',
    ERROR: 'error'
};

// Announcement priorities
const ANNOUNCEMENT_PRIORITIES = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent'
};

// Programming languages
const PROGRAMMING_LANGUAGES = {
    JAVASCRIPT: 'javascript',
    PYTHON: 'python',
    JAVA: 'java',
    CPP: 'cpp',
    C: 'c',
    GO: 'go',
    RUST: 'rust',
    RUBY: 'ruby',
    PHP: 'php',
    KOTLIN: 'kotlin',
    SWIFT: 'swift',
    CSHARP: 'csharp'
};

// File upload limits
const UPLOAD_LIMITS = {
    AVATAR_SIZE: 5 * 1024 * 1024, // 5MB
    COURSE_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
    DOCUMENT_SIZE: 50 * 1024 * 1024 // 50MB
};

// Rate limits
const RATE_LIMITS = {
    GENERAL: 100, // per 15 minutes
    AUTH: 5, // per 15 minutes
    CODE_EXECUTION: 10, // per minute
    UPLOAD: 20, // per 15 minutes
    OTP: 3 // per 5 minutes
};

// XP rewards
const XP_REWARDS = {
    EASY_PROBLEM: 50,
    MEDIUM_PROBLEM: 100,
    HARD_PROBLEM: 200,
    FIRST_SOLVE: 25,
    STREAK_7_DAYS: 50,
    STREAK_30_DAYS: 200,
    STREAK_100_DAYS: 500
};

// XP penalties
const XP_PENALTIES = {
    HINT_FIRST: -10,
    HINT_SECOND: -15,
    HINT_THIRD: -20,
    HINT_ADDITIONAL: -25
};

// Email templates
const EMAIL_TYPES = {
    REGISTRATION: 'registration',
    PASSWORD_RESET: 'password_reset',
    EMAIL_CHANGE: 'email_change',
    WELCOME: 'welcome',
    BATCH_INVITATION: 'batch_invitation'
};

// Time durations (in milliseconds)
const TIME_DURATIONS = {
    MINUTE: 60 * 1000,
    HOUR: 60 * 60 * 1000,
    DAY: 24 * 60 * 60 * 1000,
    WEEK: 7 * 24 * 60 * 60 * 1000,
    MONTH: 30 * 24 * 60 * 60 * 1000,
    YEAR: 365 * 24 * 60 * 60 * 1000
};

// Default pagination
const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
};

// HTTP status codes
const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
};

// Error messages
const ERROR_MESSAGES = {
    VALIDATION_FAILED: 'Validation failed',
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Access forbidden',
    NOT_FOUND: 'Resource not found',
    CONFLICT: 'Resource already exists',
    RATE_LIMIT: 'Too many requests',
    SERVER_ERROR: 'Internal server error',
    INVALID_TOKEN: 'Invalid or expired token',
    INVALID_CREDENTIALS: 'Invalid credentials',
    ACCOUNT_NOT_VERIFIED: 'Account not verified',
    FILE_TOO_LARGE: 'File size too large',
    INVALID_FILE_TYPE: 'Invalid file type'
};

// Success messages
const SUCCESS_MESSAGES = {
    CREATED: 'Resource created successfully',
    UPDATED: 'Resource updated successfully',
    DELETED: 'Resource deleted successfully',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    OTP_SENT: 'OTP sent successfully',
    PASSWORD_RESET: 'Password reset successfully',
    EMAIL_VERIFIED: 'Email verified successfully',
    FILE_UPLOADED: 'File uploaded successfully'
};

// Regular expressions
const REGEX_PATTERNS = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/,
    PHONE: /^[\+]?[1-9][\d]{0,15}$/,
    GITHUB_URL: /^https:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+/,
    YOUTUBE_URL: /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/,
    LINKEDIN_URL: /^https:\/\/(www\.)?linkedin\.com\/in\/[\w\-]+/,
    MONGODB_ID: /^[0-9a-fA-F]{24}$/
};

// Theme options
const THEMES = {
    LIGHT: 'light',
    DARK: 'dark'
};

// Note colors
const NOTE_COLORS = {
    YELLOW: 'yellow',
    GREEN: 'green',
    BLUE: 'blue',
    PINK: 'pink',
    PURPLE: 'purple',
    ORANGE: 'orange'
};

// Editorial approaches
const EDITORIAL_APPROACHES = {
    BRUTE_FORCE: 'Brute Force',
    OPTIMIZED: 'Optimized',
    MATHEMATICAL: 'Mathematical',
    DYNAMIC_PROGRAMMING: 'Dynamic Programming',
    GREEDY: 'Greedy',
    DIVIDE_AND_CONQUER: 'Divide and Conquer',
    OTHER: 'Other'
};

// Environment variables required
const REQUIRED_ENV_VARS = [
    'NODE_ENV',
    'PORT',
    'MONGODB_URI',
    'JWT_SECRET',
    'EMAIL_USER',
    'EMAIL_PASS',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'FRONTEND_URL'
];

// API response structure
const API_RESPONSE = {
    SUCCESS: (data = null, message = 'Success') => ({
        success: true,
        message,
        data
    }),
    ERROR: (message = 'Error', errors = null) => ({
        success: false,
        message,
        errors
    }),
    PAGINATED: (data, pagination, message = 'Success') => ({
        success: true,
        message,
        data,
        pagination
    })
};

module.exports = {
    USER_ROLES,
    PROBLEM_DIFFICULTIES,
    COURSE_CATEGORIES,
    COURSE_DIFFICULTIES,
    SUBMISSION_VERDICTS,
    XP_TYPES,
    ANNOUNCEMENT_TYPES,
    ANNOUNCEMENT_PRIORITIES,
    PROGRAMMING_LANGUAGES,
    UPLOAD_LIMITS,
    RATE_LIMITS,
    XP_REWARDS,
    XP_PENALTIES,
    EMAIL_TYPES,
    TIME_DURATIONS,
    PAGINATION,
    HTTP_STATUS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    REGEX_PATTERNS,
    THEMES,
    NOTE_COLORS,
    EDITORIAL_APPROACHES,
    REQUIRED_ENV_VARS,
    API_RESPONSE
};
