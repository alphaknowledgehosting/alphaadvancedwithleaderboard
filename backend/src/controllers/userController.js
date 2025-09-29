const User = require('../models/User');
const MenteeBatch = require('../models/MenteeBatch');
const cloudinaryService = require('../services/cloudinaryService');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class UserController {
    // UPDATED: Update user profile with comprehensive profile information
    async updateProfile(req, res, next) {
        try {
            const userId = req.user.id;
            const updates = { ...req.body };

            console.log('📝 Profile update request:', {
                userId,
                updates: JSON.stringify(updates, null, 2)
            });

            // Disallow changing sensitive fields
            ['password', 'email', 'role', 'xp', 'isVerified', 'currentStreak', 'totalSubmissions', 'accuracy', 'problemsSolved', 'solvedProblems'].forEach(field => {
                delete updates[field];
            });

            // Validate and sanitize profile data
            if (updates.profile) {
                // Validate year if provided
                if (updates.profile.year && (updates.profile.year < 1 || updates.profile.year > 5)) {
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({
                        success: false,
                        message: 'Year must be between 1 and 5'
                    });
                }

                // Validate skills array
                if (updates.profile.skills) {
                    if (!Array.isArray(updates.profile.skills)) {
                        return res.status(HTTP_STATUS.BAD_REQUEST).json({
                            success: false,
                            message: 'Skills must be an array'
                        });
                    }
                    
                    // Limit skills array length and validate each skill
                    updates.profile.skills = updates.profile.skills
                        .filter(skill => skill && typeof skill === 'string')
                        .map(skill => skill.trim())
                        .filter(skill => skill.length > 0)
                        .slice(0, 20); // Limit to 20 skills
                }

                // Validate URLs if provided
                const urlPattern = /^https?:\/\/.+/;
                if (updates.profile.github && updates.profile.github.trim()) {
                    if (!urlPattern.test(updates.profile.github)) {
                        return res.status(HTTP_STATUS.BAD_REQUEST).json({
                            success: false,
                            message: 'GitHub URL must be a valid URL starting with http:// or https://'
                        });
                    }
                }

                if (updates.profile.linkedin && updates.profile.linkedin.trim()) {
                    if (!urlPattern.test(updates.profile.linkedin)) {
                        return res.status(HTTP_STATUS.BAD_REQUEST).json({
                            success: false,
                            message: 'LinkedIn URL must be a valid URL starting with http:// or https://'
                        });
                    }
                }

                // Trim string values
                Object.keys(updates.profile).forEach(key => {
                    if (typeof updates.profile[key] === 'string') {
                        updates.profile[key] = updates.profile[key].trim();
                    }
                });

                // Validate bio length
                if (updates.profile.bio && updates.profile.bio.length > 500) {
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({
                        success: false,
                        message: 'Bio must be less than 500 characters'
                    });
                }

                // Validate college length
                if (updates.profile.college && updates.profile.college.length > 100) {
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({
                        success: false,
                        message: 'College name must be less than 100 characters'
                    });
                }
            }

            // Validate name if provided
            if (updates.name) {
                updates.name = updates.name.trim();
                if (updates.name.length > 50) {
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({
                        success: false,
                        message: 'Name must be less than 50 characters'
                    });
                }
                if (updates.name.length < 1) {
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({
                        success: false,
                        message: 'Name is required'
                    });
                }
            }

            console.log('✅ Validated profile updates:', updates);

            // Get current user to merge profile updates
            const currentUser = await User.findById(userId);
            if (!currentUser) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Merge profile updates with existing profile
            if (updates.profile) {
                const currentProfile = currentUser.profile || {};
                updates.profile = {
                    bio: updates.profile.bio !== undefined ? updates.profile.bio : currentProfile.bio,
                    college: updates.profile.college !== undefined ? updates.profile.college : currentProfile.college,
                    year: updates.profile.year !== undefined ? updates.profile.year : currentProfile.year,
                    skills: updates.profile.skills !== undefined ? updates.profile.skills : currentProfile.skills,
                    github: updates.profile.github !== undefined ? updates.profile.github : currentProfile.github,
                    linkedin: updates.profile.linkedin !== undefined ? updates.profile.linkedin : currentProfile.linkedin
                };
            }

            // Update user with validated data
            const user = await User.findByIdAndUpdate(
                userId,
                { $set: updates },
                { 
                    new: true, 
                    runValidators: true,
                    context: 'query' // Ensures validators run on update
                }
            ).select('-password -otp');

            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            console.log('✅ Profile updated successfully:', {
                userId,
                name: user.name,
                profileFields: Object.keys(user.profile || {})
            });

            await logger.logActivity(userId, 'profile_updated', 'user', { 
                updates: {
                    name: updates.name ? 'Updated' : 'Unchanged',
                    profileFields: updates.profile ? Object.keys(updates.profile) : 'None'
                }
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Profile updated successfully',
                data: { user }
            });
        } catch (error) {
            console.error('❌ Profile update error:', error);
            next(error);
        }
    }

    // Upload avatar
    async uploadAvatar(req, res, next) {
        try {
            const userId = req.user.id;

            if (!req.file) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'No file provided'
                });
            }

            // Upload to Cloudinary
            const uploadResult = await cloudinaryService.uploadAvatar(req.file.buffer);

            const user = await User.findById(userId);
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false, message: 'User not found'
                });
            }

            // Delete old avatar if exists
            if (user.avatar?.public_id) {
                await cloudinaryService.deleteFile(user.avatar.public_id);
            }

            user.avatar = {
                url: uploadResult.url,
                public_id: uploadResult.public_id
            };
            await user.save();

            await logger.logActivity(userId, 'avatar_uploaded', 'user');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.FILE_UPLOADED,
                data: { avatar: user.avatar }
            });
        } catch (error) {
            next(error);
        }
    }

    // Change password
    async changePassword(req, res, next) {
        try {
            const userId = req.user.id;
            const { currentPassword, newPassword } = req.body;

            // Validate input
            if (!currentPassword || !newPassword) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Current password and new password are required'
                });
            }

            if (newPassword.length < 6) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'New password must be at least 6 characters long'
                });
            }

            // Always select +password for auth
            const user = await User.findById(userId).select('+password');
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Confirm that .password is actually present
            if (!user.password) {
                return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: 'User password could not be loaded from the database.'
                });
            }

            // Verify current password
            const isCurrentPasswordValid = await user.comparePassword(currentPassword);
            if (!isCurrentPasswordValid) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Current password is incorrect'
                });
            }

            // Check if new password is different from current
            const isSamePassword = await user.comparePassword(newPassword);
            if (isSamePassword) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'New password must be different from current password'
                });
            }

            // Assign new plain password, pre-save will hash
            user.password = newPassword;
            await user.save();

            await logger.logActivity(userId, 'password_changed', 'user');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Password updated successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    // Delete account
    async deleteAccount(req, res, next) {
        try {
            const userId = req.user.id;
            const { password } = req.body;

            if (!password) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Password is required to delete account'
                });
            }

            const user = await User.findById(userId).select('+password');
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }
            if (!user.password) {
                return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                    success: false,
                    message: 'User password could not be loaded from the database.'
                });
            }

            // Verify password
            const isPasswordValid = await user.comparePassword(password);
            if (!isPasswordValid) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Password is incorrect'
                });
            }

            // Delete avatar from Cloudinary if exists
            if (user.avatar?.public_id) {
                await cloudinaryService.deleteFile(user.avatar.public_id);
            }

            await User.findByIdAndDelete(userId);

            await logger.logActivity(userId, 'account_deleted', 'user');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Account deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Get comprehensive user statistics including profile completeness
    async getStats(req, res, next) {
        try {
            const userId = req.user.id;

            // Fetch fresh user data
            const user = await User.findById(userId);
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Calculate profile completeness
            const profileFields = ['bio', 'college', 'year', 'skills', 'github', 'linkedin'];
            const completedFields = profileFields.filter(field => {
                const value = user.profile?.[field];
                if (field === 'skills') {
                    return Array.isArray(value) && value.length > 0;
                }
                return value && value.toString().trim().length > 0;
            });

            const profileCompleteness = Math.round((completedFields.length / profileFields.length) * 100);

            const stats = {
                totalXP: user.xp || 0,
                currentXP: user.xp || 0,
                problemsSolved: user.problemsSolved || 0,
                currentStreak: user.currentStreak || 0,
                totalSubmissions: user.totalSubmissions || 0,
                accuracy: user.accuracy || 0,
                profileCompleteness,
                completedProfileFields: completedFields.length,
                totalProfileFields: profileFields.length,
                hasAvatar: !!(user.avatar?.url),
                memberSince: user.createdAt,
                lastActive: user.lastActive
            };

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Statistics retrieved successfully',
                data: { stats }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Get user profile with complete information
    async getProfile(req, res, next) {
        try {
            const userId = req.user.id;

            const user = await User.findById(userId)
                .select('-password -otp')
                .populate('batches', 'name description');

            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            // Calculate profile completeness
            const profileFields = ['bio', 'college', 'year', 'skills', 'github', 'linkedin'];
            const completedFields = profileFields.filter(field => {
                const value = user.profile?.[field];
                if (field === 'skills') {
                    return Array.isArray(value) && value.length > 0;
                }
                return value && value.toString().trim().length > 0;
            });

            const profileData = {
                ...user.toObject(),
                profileCompleteness: Math.round((completedFields.length / profileFields.length) * 100),
                completedProfileFields: completedFields.length,
                totalProfileFields: profileFields.length
            };

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Profile retrieved successfully',
                data: { user: profileData }
            });
        } catch (error) {
            next(error);
        }
    }

    // Join batch via link
    async joinBatch(req, res, next) {
        try {
            const userId = req.user.id;
            const { token } = req.params;

            const batch = await MenteeBatch.findOne({ joinToken: token });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Invalid or expired join link'
                });
            }

            if (!batch.settings?.allowJoin) {
                return res.status(HTTP_STATUS.FORBIDDEN).json({
                    success: false,
                    message: 'Batch is not accepting new students'
                });
            }

            if (batch.students.length >= batch.maxStudents) {
                return res.status(HTTP_STATUS.FORBIDDEN).json({
                    success: false,
                    message: 'Batch is full'
                });
            }

            const isAlreadyMember = batch.students.some(
                student => String(student.userId) === String(userId)
            );

            if (isAlreadyMember) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Already a member of this batch'
                });
            }

            batch.students.push({
                userId,
                joinedAt: new Date()
            });
            await batch.save();

            await User.findByIdAndUpdate(userId, {
                $addToSet: { batches: batch._id }
            });

            await logger.logActivity(userId, 'batch_joined', 'batch', { batchId: batch._id });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Successfully joined the batch',
                data: {
                    batch: {
                        id: batch._id,
                        name: batch.name,
                        description: batch.description
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get user's batches
    async getBatches(req, res, next) {
        try {
            const userId = req.user.id;

            const user = await User.findById(userId)
                .populate({
                    path: 'batches',
                    select: 'name description mentor students settings createdAt',
                    populate: {
                        path: 'mentor',
                        select: 'name email avatar'
                    }
                });

            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Batches retrieved successfully',
                data: { batches: user.batches || [] }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Update preferences with validation
    async updatePreferences(req, res, next) {
        try {
            const userId = req.user.id;
            const { theme, notifications } = req.body;

            // Validate theme
            if (theme && !['light', 'dark'].includes(theme)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Theme must be either "light" or "dark"'
                });
            }

            // Validate notifications
            if (notifications !== undefined && typeof notifications !== 'boolean') {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Notifications must be a boolean value'
                });
            }

            const updateData = {};
            if (theme !== undefined) updateData['preferences.theme'] = theme;
            if (notifications !== undefined) updateData['preferences.notifications'] = notifications;

            const user = await User.findByIdAndUpdate(
                userId,
                { $set: updateData },
                { new: true }
            ).select('preferences');

            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            await logger.logActivity(userId, 'preferences_updated', 'user', { 
                theme: theme || 'unchanged',
                notifications: notifications !== undefined ? notifications : 'unchanged'
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Preferences updated successfully',
                data: { preferences: user.preferences }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UserController();
