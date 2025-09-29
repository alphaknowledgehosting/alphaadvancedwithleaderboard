const jwt = require('jsonwebtoken');
const crypto = require('crypto');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '30d';

/**
 * Generate access token
 */
const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, { 
        expiresIn: JWT_EXPIRES_IN,
        issuer: 'alpha-knowledge',
        audience: 'alpha-knowledge-users'
    });
};

/**
 * Generate refresh token
 */
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, { 
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
        issuer: 'alpha-knowledge',
        audience: 'alpha-knowledge-users'
    });
};

/**
 * Verify token
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET, {
            issuer: 'alpha-knowledge',
            audience: 'alpha-knowledge-users'
        });
    } catch (error) {
        throw error;
    }
};

/**
 * Decode token without verification (for debugging)
 */
const decodeToken = (token) => {
    return jwt.decode(token, { complete: true });
};

/**
 * Generate token pair (access + refresh)
 */
const generateTokenPair = (payload) => {
    const accessToken = generateToken(payload);
    const refreshToken = generateRefreshToken({
        id: payload.id,
        type: 'refresh'
    });

    return {
        accessToken,
        refreshToken,
        expiresIn: JWT_EXPIRES_IN
    };
};

/**
 * Extract token from authorization header
 */
const extractTokenFromHeader = (authHeader) => {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
    
    return parts[1];
};

/**
 * Check if token is expired
 */
const isTokenExpired = (token) => {
    try {
        const decoded = jwt.decode(token);
        if (!decoded || !decoded.exp) return true;
        
        const currentTime = Math.floor(Date.now() / 1000);
        return decoded.exp < currentTime;
    } catch (error) {
        return true;
    }
};

/**
 * Get token expiration time
 */
const getTokenExpiration = (token) => {
    try {
        const decoded = jwt.decode(token);
        return decoded?.exp ? new Date(decoded.exp * 1000) : null;
    } catch (error) {
        return null;
    }
};

/**
 * Generate secure random token
 */
const generateSecureToken = (length = 32) => {
    return crypto.randomBytes(length).toString('hex');
};

/**
 * Create JWT payload
 */
const createJWTPayload = (user) => {
    return {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
        isVerified: user.isVerified
    };
};

/**
 * Refresh access token using refresh token
 */
const refreshAccessToken = (refreshToken) => {
    try {
        const decoded = verifyToken(refreshToken);
        
        if (decoded.type !== 'refresh') {
            throw new Error('Invalid refresh token');
        }

        // Generate new access token
        const newPayload = {
            id: decoded.id,
            // Note: You might want to fetch fresh user data here
        };

        return generateToken(newPayload);
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

module.exports = {
    generateToken,
    generateRefreshToken,
    verifyToken,
    decodeToken,
    generateTokenPair,
    extractTokenFromHeader,
    isTokenExpired,
    getTokenExpiration,
    generateSecureToken,
    createJWTPayload,
    refreshAccessToken
};
