const User = require('../models/User');
const mailService = require('../services/mailService');
const { generateTokenPair, createJWTPayload } = require('../utils/jwt');
const { generateSecureOTP } = require('../utils/generateOTP');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES } = require('../utils/constants');

class AuthController {
    // Register new user (local auth)
    async register(req, res, next) {
        try {
            const { name, email, password, role = 'Student' } = req.body;

            // Check if user already exists
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(HTTP_STATUS.CONFLICT).json({
                    success: false,
                    message: 'User already exists with this email'
                });
            }

            // Create user with OTP
            const user = new User({
                name,
                email,
                password,
                role: role === 'Student' ? 'Student' : role,
                authProvider: 'local',
                isVerified: false
            });

            // Generate default avatar with initials
            user.avatar = user.generateDefaultAvatar();

            // Generate OTP
            const otp = user.generateOTP();
            await user.save();

            // Send OTP email
            const emailResult = await mailService.sendOTP(email, otp, 'registration');
            if (!emailResult.success) {
                logger.error('Registration OTP email failed', { email, userId: user._id });
            }

            logger.logAuth('user_registered', user._id, { email, role, authProvider: 'local' });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: 'User registered successfully. Please verify your email.',
                data: {
                    userId: user._id,
                    email: user.email,
                    otpSent: emailResult.success
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Verify OTP and activate account
    async verifyOTP(req, res, next) {
        try {
            const { email, otp } = req.body;

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (user.isVerified) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Account already verified'
                });
            }

            if (!user.verifyOTP(otp)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Invalid or expired OTP'
                });
            }

            // Activate account
            user.isVerified = true;
            user.otp = undefined;
            await user.save();

            // Send welcome email
            await mailService.sendWelcomeEmail(user.email, user.name);

            // Generate tokens
            const tokens = generateTokenPair(createJWTPayload(user));

            logger.logAuth('account_verified', user._id, { email });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Account verified successfully',
                data: {
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatar: user.avatar,
                        xp: user.xp,
                        authProvider: user.authProvider
                    },
                    ...tokens
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Login user (local auth)
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            // Find user and include password for comparison
            const user = await User.findOne({ email }).select('+password');
            if (!user) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: ERROR_MESSAGES.INVALID_CREDENTIALS
                });
            }

            // Check if user is using Google OAuth
            if (user.authProvider === 'google') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'This account uses Google login. Please sign in with Google.'
                });
            }

            // Check password
            const isPasswordValid = await user.comparePassword(password);
            if (!isPasswordValid) {
                logger.logSecurity('failed_login_attempt', { email, ip: req.ip });
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: ERROR_MESSAGES.INVALID_CREDENTIALS
                });
            }

            // Check if account is verified
            if (!user.isVerified) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({
                    success: false,
                    message: ERROR_MESSAGES.ACCOUNT_NOT_VERIFIED
                });
            }

            // Update last active
            user.lastActive = new Date();
            await user.save();

            // Generate tokens
            const tokens = generateTokenPair(createJWTPayload(user));

            logger.logAuth('user_login', user._id, { email, ip: req.ip, authProvider: 'local' });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
                data: {
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatar: user.avatar,
                        xp: user.xp,
                        preferences: user.preferences,
                        authProvider: user.authProvider
                    },
                    ...tokens
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Google OAuth Success - FIXED
    async googleAuthSuccess(req, res, next) {
        try {
            console.log('🔄 Google OAuth Success - Processing user...');
            
            if (!req.user) {
                console.error('❌ No user found in request');
                const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
                return res.redirect(`${frontendUrl}/login?error=oauth_failed`);
            }

            console.log('✅ User authenticated:', {
                id: req.user._id,
                email: req.user.email,
                role: req.user.role
            });

            // Update last active
            req.user.lastActive = new Date();
            await req.user.save();

            // Generate tokens
            const tokens = generateTokenPair(createJWTPayload(req.user));

            // Validate tokens are strings
            if (!tokens.accessToken || !tokens.refreshToken || 
                typeof tokens.accessToken !== 'string' || 
                typeof tokens.refreshToken !== 'string') {
                console.error('❌ Invalid tokens generated:', tokens);
                const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
                return res.redirect(`${frontendUrl}/login?error=token_generation_failed`);
            }

            logger.logAuth('google_oauth_login', req.user._id, { 
                email: req.user.email, 
                ip: req.ip 
            });

            // Construct redirect URL using URLSearchParams for proper encoding
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            const params = new URLSearchParams({
                token: tokens.accessToken,
                refreshToken: tokens.refreshToken
            });
            
            const redirectUrl = `${frontendUrl}/auth/google/success?${params.toString()}`;
            
            console.log('🔗 Redirecting to:', `${frontendUrl}/auth/google/success?token=[HIDDEN]&refreshToken=[HIDDEN]`);
            
            res.redirect(redirectUrl);
        } catch (error) {
            console.error('❌ Google OAuth Success Error:', error);
            const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
            res.redirect(`${frontendUrl}/login?error=oauth_processing_failed`);
        }
    }

    // Google OAuth Failure - Enhanced
    async googleAuthFailure(req, res, next) {
        console.error('❌ Google OAuth Failure');
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const redirectUrl = `${frontendUrl}/login?error=oauth_failed`;
        res.redirect(redirectUrl);
    }

    // Handle Google OAuth Callback (for frontend API calls)
    async handleGoogleCallback(req, res, next) {
        try {
            const { token, refreshToken } = req.body;

            if (!token || !refreshToken) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Missing authentication tokens'
                });
            }

            // Verify tokens here if needed
            // This is called by your frontend GoogleAuthSuccess component

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Google authentication successful',
                data: {
                    accessToken: token,
                    refreshToken: refreshToken
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Forgot password
    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(HTTP_STATUS.OK).json({
                    success: true,
                    message: 'If the email exists, password reset instructions have been sent.'
                });
            }

            // Check if user is using Google OAuth
            if (user.authProvider === 'google') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'This account uses Google login. Password reset is not available.'
                });
            }

            // Generate OTP
            const otp = user.generateOTP();
            await user.save();

            // Send reset email
            const emailResult = await mailService.sendOTP(email, otp, 'password_reset');
            
            logger.logAuth('password_reset_requested', user._id, { email });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'If the email exists, password reset instructions have been sent.',
                data: { otpSent: emailResult.success }
            });
        } catch (error) {
            next(error);
        }
    }

    // Reset password
    async resetPassword(req, res, next) {
        try {
            const { email, otp, newPassword } = req.body;

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Invalid reset request'
                });
            }

            // Check if user is using Google OAuth
            if (user.authProvider === 'google') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'This account uses Google login. Password reset is not available.'
                });
            }

            if (!user.verifyOTP(otp)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Invalid or expired OTP'
                });
            }

            // Update password
            user.password = newPassword;
            user.otp = undefined;
            await user.save();

            logger.logAuth('password_reset_completed', user._id, { email });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.PASSWORD_RESET
            });
        } catch (error) {
            next(error);
        }
    }

    // Get current user profile
    async getProfile(req, res, next) {
        try {
            const user = await User.findById(req.user.id)
                .populate('batches', 'name menteeId')
                .select('-password -otp');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Profile retrieved successfully',
                data: { user }
            });
        } catch (error) {
            next(error);
        }
    }

    // Logout user
    async logout(req, res, next) {
        try {
            logger.logAuth('user_logout', req.user.id);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.LOGOUT_SUCCESS
            });
        } catch (error) {
            return res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Logged out'
            });
        }
    }

    // Resend OTP
    async resendOTP(req, res, next) {
        try {
            const { email } = req.body;

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            if (user.isVerified) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Account already verified'
                });
            }

            if (user.authProvider === 'google') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Google accounts are automatically verified'
                });
            }

            // Generate new OTP
            const otp = user.generateOTP();
            await user.save();

            // Send OTP email
            const emailResult = await mailService.sendOTP(email, otp, 'registration');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'OTP sent successfully',
                data: { otpSent: emailResult.success }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
