const bcrypt = require('bcryptjs');
const crypto = require('crypto');

/**
 * Hash password using bcrypt
 */
const hashPassword = async (password, saltRounds = 12) => {
    try {
        const salt = await bcrypt.genSalt(saltRounds);
        const hashedPassword = await bcrypt.hash(password, salt);
        return hashedPassword;
    } catch (error) {
        throw new Error('Password hashing failed: ' + error.message);
    }
};

/**
 * Compare password with hash
 */
const comparePassword = async (password, hashedPassword) => {
    try {
        return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
        throw new Error('Password comparison failed: ' + error.message);
    }
};

/**
 * Generate salt
 */
const generateSalt = async (rounds = 12) => {
    try {
        return await bcrypt.genSalt(rounds);
    } catch (error) {
        throw new Error('Salt generation failed: ' + error.message);
    }
};

/**
 * Hash password with custom salt
 */
const hashPasswordWithSalt = async (password, salt) => {
    try {
        return await bcrypt.hash(password, salt);
    } catch (error) {
        throw new Error('Password hashing with salt failed: ' + error.message);
    }
};

/**
 * Validate password strength
 */
const validatePasswordStrength = (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    const strength = {
        isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers,
        length: password.length >= minLength,
        hasUpperCase,
        hasLowerCase,
        hasNumbers,
        hasSpecialChar,
        score: 0
    };
    
    // Calculate strength score
    if (strength.length) strength.score += 1;
    if (strength.hasUpperCase) strength.score += 1;
    if (strength.hasLowerCase) strength.score += 1;
    if (strength.hasNumbers) strength.score += 1;
    if (strength.hasSpecialChar) strength.score += 1;
    
    // Additional points for length
    if (password.length >= 12) strength.score += 1;
    if (password.length >= 16) strength.score += 1;
    
    return strength;
};

/**
 * Generate secure random password
 */
const generateSecurePassword = (length = 12, options = {}) => {
    const {
        includeUpperCase = true,
        includeLowerCase = true,
        includeNumbers = true,
        includeSpecialChars = true,
        excludeSimilar = true
    } = options;
    
    let charset = '';
    
    if (includeUpperCase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeLowerCase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (includeNumbers) charset += '0123456789';
    if (includeSpecialChars) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    if (excludeSimilar) {
        charset = charset.replace(/[0O1lI]/g, ''); // Remove similar looking characters
    }
    
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = crypto.randomInt(0, charset.length);
        password += charset[randomIndex];
    }
    
    return password;
};

/**
 * Hash sensitive data (not passwords)
 */
const hashData = (data, algorithm = 'sha256') => {
    return crypto.createHash(algorithm).update(data).digest('hex');
};

/**
 * Create HMAC hash
 */
const createHMAC = (data, secret, algorithm = 'sha256') => {
    return crypto.createHmac(algorithm, secret).update(data).digest('hex');
};

/**
 * Verify HMAC hash
 */
const verifyHMAC = (data, secret, hash, algorithm = 'sha256') => {
    const computedHash = createHMAC(data, secret, algorithm);
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(computedHash));
};

/**
 * Generate salt for custom hashing
 */
const generateCustomSalt = (length = 16) => {
    return crypto.randomBytes(length).toString('hex');
};

/**
 * Time-safe string comparison
 */
const timingSafeCompare = (a, b) => {
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

/**
 * Encrypt sensitive data
 */
const encryptData = (data, key) => {
    const algorithm = 'aes-256-gcm';
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher(algorithm, key, iv);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
        encrypted,
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex')
    };
};

/**
 * Decrypt sensitive data
 */
const decryptData = (encryptedData, key, iv, authTag) => {
    const algorithm = 'aes-256-gcm';
    
    const decipher = crypto.createDecipher(algorithm, key, Buffer.from(iv, 'hex'));
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
};

module.exports = {
    hashPassword,
    comparePassword,
    generateSalt,
    hashPasswordWithSalt,
    validatePasswordStrength,
    generateSecurePassword,
    hashData,
    createHMAC,
    verifyHMAC,
    generateCustomSalt,
    timingSafeCompare,
    encryptData,
    decryptData
};
