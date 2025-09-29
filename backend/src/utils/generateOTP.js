const crypto = require('crypto');

/**
 * Generate numeric OTP
 */
const generateNumericOTP = (length = 6) => {
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Generate alphanumeric OTP
 */
const generateAlphanumericOTP = (length = 8) => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return result;
};

/**
 * Generate crypto-secure OTP
 */
const generateSecureOTP = (length = 6, type = 'numeric') => {
    if (type === 'numeric') {
        let otp = '';
        for (let i = 0; i < length; i++) {
            otp += crypto.randomInt(0, 10);
        }
        return otp;
    } else {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let otp = '';
        
        for (let i = 0; i < length; i++) {
            const randomIndex = crypto.randomInt(0, characters.length);
            otp += characters[randomIndex];
        }
        
        return otp;
    }
};

/**
 * Generate OTP with expiration
 */
const generateOTPWithExpiry = (length = 6, expiryMinutes = 10) => {
    const otp = generateSecureOTP(length);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
    
    return {
        otp,
        expiresAt,
        isValid: function() {
            return new Date() < this.expiresAt;
        }
    };
};

/**
 * Verify OTP
 */
const verifyOTP = (providedOTP, storedOTP, expiresAt) => {
    // Check if OTP is expired
    if (new Date() > new Date(expiresAt)) {
        return {
            valid: false,
            error: 'OTP has expired'
        };
    }
    
    // Check if OTP matches
    if (providedOTP !== storedOTP) {
        return {
            valid: false,
            error: 'Invalid OTP'
        };
    }
    
    return {
        valid: true,
        error: null
    };
};

/**
 * Generate PIN (Personal Identification Number)
 */
const generatePIN = (length = 4) => {
    let pin = '';
    for (let i = 0; i < length; i++) {
        pin += crypto.randomInt(0, 10);
    }
    return pin;
};

/**
 * Generate token for password reset/email verification
 */
const generateToken = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

/**
 * Generate time-based OTP (TOTP) - basic implementation
 */
const generateTOTP = (secret, timeStep = 30, digits = 6) => {
    const time = Math.floor(Date.now() / 1000 / timeStep);
    const hmac = crypto.createHmac('sha1', secret);
    hmac.update(Buffer.from(time.toString(16).padStart(16, '0'), 'hex'));
    
    const hash = hmac.digest();
    const offset = hash[hash.length - 1] & 0xf;
    const code = (hash.readUInt32BE(offset) & 0x7fffffff) % Math.pow(10, digits);
    
    return code.toString().padStart(digits, '0');
};

/**
 * Mask OTP for logging (security)
 */
const maskOTP = (otp, visibleChars = 2) => {
    if (!otp || otp.length <= visibleChars) return '*'.repeat(6);
    
    const visible = otp.substring(0, visibleChars);
    const masked = '*'.repeat(otp.length - visibleChars);
    
    return visible + masked;
};

/**
 * Generate backup codes
 */
const generateBackupCodes = (count = 8, length = 8) => {
    const codes = [];
    
    for (let i = 0; i < count; i++) {
        codes.push(generateAlphanumericOTP(length));
    }
    
    return codes;
};

module.exports = {
    generateNumericOTP,
    generateAlphanumericOTP,
    generateSecureOTP,
    generateOTPWithExpiry,
    verifyOTP,
    generatePIN,
    generateToken,
    generateTOTP,
    maskOTP,
    generateBackupCodes
};
