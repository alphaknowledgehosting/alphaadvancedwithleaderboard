const XPLog = require('../models/XPLog');
const User = require('../models/User');
const Problem = require('../models/Problem');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../utils/constants');
const mongoose = require('mongoose');

class XPController {
    constructor() {
        // Bind methods to ensure 'this' context is preserved
        this.getXPHistory = this.getXPHistory.bind(this);
        this.getXPStats = this.getXPStats.bind(this);
        this.getXPAnalytics = this.getXPAnalytics.bind(this);
        this.calculateTotalActiveDays = this.calculateTotalActiveDays.bind(this);
        this.calculateCurrentStreak = this.calculateCurrentStreak.bind(this);
        this.getLeaderboard = this.getLeaderboard.bind(this);
        this.getGlobalXPStats = this.getGlobalXPStats.bind(this);
    }

    // UPDATED: XP Controller getXPHistory method with better problem population
    async getXPHistory(req, res, next) {
        try {
            const userId = req.user.id;
            const { limit = 50, page = 1, type } = req.query;
            
            const query = { userId: new mongoose.Types.ObjectId(userId) };
            if (type) query.type = type;
            
            const skip = (page - 1) * limit;
            
            console.log('📋 Fetching XP history with query:', query);
            console.log('📋 Pagination:', { page, limit, skip });
            
            // Get XP logs with lean for better performance
            const xpLogs = await XPLog.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean();

            console.log('📋 XP History found:', xpLogs.length, 'logs');

            // Log sample data for debugging
            if (xpLogs.length > 0) {
                const sampleLog = xpLogs.find(log => log.type === 'problem_solved') || xpLogs[0];
                console.log('📋 Sample XP log structure:', {
                    id: sampleLog._id,
                    type: sampleLog.type,
                    description: sampleLog.description,
                    problemId: sampleLog.problemId,
                    metadataProblemId: sampleLog.metadata?.problemId,
                    hasDirectProblemId: !!sampleLog.problemId,
                    hasMetadataProblemId: !!sampleLog.metadata?.problemId,
                    createdAt: sampleLog.createdAt
                });
            }

            // Return logs as-is since frontend will handle enrichment with problem cache
            const total = await XPLog.countDocuments(query);

            console.log('✅ Returning', xpLogs.length, 'raw XP logs for frontend processing');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'XP history retrieved successfully',
                data: {
                    xpLogs: xpLogs, // Send raw logs
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            console.error('❌ Error getting XP history:', error);
            next(error);
        }
    }

    // ENHANCED: Calculate total active days from all XP activity
    async calculateTotalActiveDays(userId) {
        try {
            console.log('📅 Calculating total active days for user:', userId);
            
            const userObjectId = mongoose.Types.ObjectId.isValid(userId) 
                ? new mongoose.Types.ObjectId(userId) 
                : userId;

            // Get ALL XP logs for this user (no date limit for lifetime stats)
            const allActiveDays = await XPLog.aggregate([
                {
                    $match: {
                        userId: userObjectId
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: { 
                                format: "%Y-%m-%d", 
                                date: "$createdAt",
                                timezone: "UTC"
                            }
                        },
                        totalXP: { $sum: '$delta' },
                        activities: { $sum: 1 },
                        problemsSolved: {
                            $sum: {
                                $cond: [{ $eq: ['$type', 'problem_solved'] }, 1, 0]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            console.log('📊 Found activity on', allActiveDays.length, 'days');

            const totalDaysWithActivity = allActiveDays.length;
            const totalDaysWithProblems = allActiveDays.filter(day => day.problemsSolved > 0).length;

            console.log('📈 Activity summary:', {
                totalDaysWithActivity,
                totalDaysWithProblems
            });

            return {
                totalDaysWithActivity,
                totalDaysWithProblems,
                activeDays: allActiveDays
            };
        } catch (error) {
            console.error('❌ Error calculating active days:', error);
            return {
                totalDaysWithActivity: 0,
                totalDaysWithProblems: 0,
                activeDays: []
            };
        }
    }

    // SIMPLIFIED: Enhanced streak calculation
    async calculateCurrentStreak(userId) {
        try {
            console.log('🔥 STREAK CALCULATION: Starting for userId:', userId);
            
            const userObjectId = mongoose.Types.ObjectId.isValid(userId) 
                ? new mongoose.Types.ObjectId(userId) 
                : userId;

            // Get the last 365 days of problem-solving activity
            const oneYearAgo = new Date();
            oneYearAgo.setDate(oneYearAgo.getDate() - 365);
            oneYearAgo.setHours(0, 0, 0, 0);

            // Get all problem-solving XP logs
            const problemSolvingLogs = await XPLog.find({
                userId: userObjectId,
                type: 'problem_solved',
                delta: { $gt: 0 },
                createdAt: { $gte: oneYearAgo }
            }).sort({ createdAt: -1 }).lean();

            console.log('📊 Found problem solving logs:', problemSolvingLogs.length);

            if (problemSolvingLogs.length === 0) {
                console.log('❌ No problem solving logs found');
                return {
                    currentStreak: 0,
                    longestStreak: 0,
                    calendar: {},
                    totalDaysWithActivity: 0,
                    totalDaysWithProblems: 0
                };
            }

            // Group by UTC date
            const dayMap = new Map();
            problemSolvingLogs.forEach(log => {
                const utcDate = log.createdAt.toISOString().split('T')[0];
                
                if (!dayMap.has(utcDate)) {
                    dayMap.set(utcDate, {
                        date: utcDate,
                        problems: 0,
                        xp: 0
                    });
                }
                
                const dayData = dayMap.get(utcDate);
                dayData.problems += 1;
                dayData.xp += log.delta;
            });

            const problemDays = Array.from(dayMap.keys()).sort();
            console.log('📅 Days with problems (last few):', problemDays.slice(-5));

            // Calculate current streak
            let currentStreak = 0;
            const today = new Date().toISOString().split('T')[0];
            const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T');
            
            let startDate = null;
            if (problemDays.includes(today)) {
                startDate = today;
            } else if (problemDays.includes(yesterday)) {
                startDate = yesterday;
            }

            if (startDate) {
                let checkDate = new Date(startDate + 'T00:00:00Z');
                
                while (true) {
                    const checkDateStr = checkDate.toISOString().split('T');
                    
                    if (problemDays.includes(checkDateStr)) {
                        currentStreak++;
                        console.log(`✅ Streak day ${currentStreak}: ${checkDateStr}`);
                    } else {
                        console.log(`❌ No activity on: ${checkDateStr}`);
                        break;
                    }
                    
                    checkDate.setDate(checkDate.getDate() - 1);
                    if (checkDate < oneYearAgo) break;
                }
            }

            // Calculate longest streak
            let longestStreak = 0;
            let tempStreak = 0;
            let lastDate = null;

            for (const dateStr of problemDays) {
                if (lastDate === null) {
                    tempStreak = 1;
                } else {
                    const currentDate = new Date(dateStr + 'T00:00:00Z');
                    const prevDate = new Date(lastDate + 'T00:00:00Z');
                    const dayDiff = (currentDate - prevDate) / (24 * 60 * 60 * 1000);
                    
                    if (dayDiff === 1) {
                        tempStreak++;
                    } else {
                        tempStreak = 1;
                    }
                }
                
                longestStreak = Math.max(longestStreak, tempStreak);
                lastDate = dateStr;
            }

            // Create calendar
            const calendar = {};
            dayMap.forEach((dayData, dateStr) => {
                calendar[dateStr] = {
                    xp: dayData.xp,
                    totalXP: dayData.xp,
                    positiveXP: dayData.xp,
                    activities: dayData.problems,
                    problemsSolved: dayData.problems,
                    hintsUsed: 0,
                    hasStreak: true
                };
            });

            const result = {
                currentStreak,
                longestStreak,
                calendar,
                totalDaysWithActivity: problemDays.length,
                totalDaysWithProblems: problemDays.length
            };

            console.log('🎯 STREAK Result:', {
                currentStreak: result.currentStreak,
                longestStreak: result.longestStreak,
                calendarDays: Object.keys(result.calendar).length
            });

            return result;

        } catch (error) {
            console.error('❌ STREAK Error:', error);
            return {
                currentStreak: 0,
                longestStreak: 0,
                calendar: {},
                totalDaysWithActivity: 0,
                totalDaysWithProblems: 0,
                error: error.message
            };
        }
    }

    // FIXED: Enhanced getXPStats with proper method calls
    async getXPStats(req, res, next) {
        try {
            console.log('=== STARTING getXPStats with LIFETIME STATS ===');
            const userId = req.user.id;

            if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Invalid user ID'
                });
            }

            const userObjectId = new mongoose.Types.ObjectId(userId);

            // Get user data
            const user = await User.findById(userObjectId)
                .select('name xp problemsSolved solvedProblems currentStreak totalSubmissions accuracy');
            
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            console.log('✅ User found:', user.name);

            // Initialize default values
            let actualProblemsSolved = user.problemsSolved || 0;
            let xpBreakdown = [];
            let hintsUsedCount = 0;
            let achievementsCount = 0;
            let totalDaysWithActivity = 0;
            let totalDaysWithProblems = 0;
            let streakData = { 
                currentStreak: user.currentStreak || 0, 
                longestStreak: 0, 
                calendar: {}
            };

            try {
                // STEP 1: Calculate problems solved from XP logs
                const problemsSolvedQuery = await XPLog.aggregate([
                    {
                        $match: {
                            userId: userObjectId,
                            type: 'problem_solved',
                            delta: { $gt: 0 },
                            $or: [
                                { 'metadata.problemId': { $exists: true, $ne: null } },
                                { problemId: { $exists: true, $ne: null } }
                            ]
                        }
                    },
                    {
                        $group: {
                            _id: { 
                                $ifNull: ['$metadata.problemId', '$problemId']
                            }
                        }
                    },
                    {
                        $count: 'uniqueProblems'
                    }
                ]);

                const calculatedProblemsSolved = problemsSolvedQuery[0]?.uniqueProblems || 0;
                actualProblemsSolved = Math.max(
                    calculatedProblemsSolved,
                    user.problemsSolved || 0,
                    user.solvedProblems?.length || 0
                );

                console.log('📊 Problems solved calculation:', {
                    fromXPLogs: calculatedProblemsSolved,
                    fromUserField: user.problemsSolved || 0,
                    fromSolvedArray: user.solvedProblems?.length || 0,
                    final: actualProblemsSolved
                });

                // STEP 2: Get XP breakdown
                xpBreakdown = await XPLog.aggregate([
                    { $match: { userId: userObjectId } },
                    {
                        $group: {
                            _id: '$type',
                            totalXP: { $sum: '$delta' },
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { totalXP: -1 } }
                ]);

                // STEP 3: Get counts
                hintsUsedCount = await XPLog.countDocuments({
                    userId: userObjectId,
                    type: 'hint_used'
                });

                achievementsCount = await XPLog.countDocuments({
                    userId: userObjectId,
                    type: 'achievement'
                });

                console.log('📈 Counts - Hints:', hintsUsedCount, 'Achievements:', achievementsCount);

                // STEP 4: Calculate lifetime active days
                console.log('📅 Calculating lifetime active days...');
                const activeDaysData = await this.calculateTotalActiveDays(userId);
                totalDaysWithActivity = activeDaysData.totalDaysWithActivity;
                totalDaysWithProblems = activeDaysData.totalDaysWithProblems;

                console.log('✅ Active days calculated:', {
                    totalDaysWithActivity,
                    totalDaysWithProblems
                });

                // STEP 5: Calculate streak data
                console.log('🔥 Calculating streak data...');
                streakData = await this.calculateCurrentStreak(userId);

                console.log('🎯 Final data:', {
                    totalDaysWithActivity,
                    totalDaysWithProblems,
                    currentStreak: streakData.currentStreak,
                    longestStreak: streakData.longestStreak
                });

            } catch (aggregationError) {
                console.error('❌ Error in aggregation queries:', aggregationError);
                actualProblemsSolved = user.problemsSolved || user.solvedProblems?.length || 0;
            }

            // Calculate XP values
            const totalXPEarned = xpBreakdown
                .filter(b => b.totalXP > 0)
                .reduce((sum, b) => sum + b.totalXP, 0);

            const totalXPSpent = Math.abs(xpBreakdown
                .filter(b => b.totalXP < 0)
                .reduce((sum, b) => sum + b.totalXP, 0));

            const stats = {
                totalXP: totalXPEarned,
                currentXP: user.xp || 0,
                spentXP: totalXPSpent,
                currentStreak: streakData.currentStreak,
                longestStreak: streakData.longestStreak,
                problemsSolved: actualProblemsSolved,
                hintsUsed: hintsUsedCount,
                achievements: achievementsCount,
                totalSubmissions: user.totalSubmissions || 0,
                accuracy: user.accuracy || 0,
                breakdown: xpBreakdown,
                streakCalendar: streakData.calendar || {},
                totalDaysWithActivity: totalDaysWithActivity,
                totalDaysWithProblems: totalDaysWithProblems
            };

            console.log('=== FINAL STATS SUMMARY ===');
            console.log('Stats being returned:', {
                totalXP: stats.totalXP,
                currentXP: stats.currentXP,
                problemsSolved: stats.problemsSolved,
                currentStreak: stats.currentStreak,
                longestStreak: stats.longestStreak,
                totalDaysWithActivity: stats.totalDaysWithActivity,
                totalDaysWithProblems: stats.totalDaysWithProblems,
                calendarDays: Object.keys(stats.streakCalendar).length
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'XP statistics retrieved successfully',
                data: stats
            });

        } catch (error) {
            console.error('=== ERROR in getXPStats ===');
            console.error('Error details:', error);
            
            res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: 'Failed to retrieve XP statistics',
                error: process.env.NODE_ENV === 'development' ? {
                    message: error.message,
                    stack: error.stack
                } : 'Internal server error'
            });
        }
    }

    // XP Analytics method
    async getXPAnalytics(req, res, next) {
        try {
            const userId = new mongoose.Types.ObjectId(req.user.id);
            const { period = '30d' } = req.query;

            let startDate;
            switch (period) {
                case '7d':
                    startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                    break;
                case '15d':
                    startDate = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);
                    break;
                case '30d':
                    startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
                    break;
                case '90d':
                    startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
                    break;
                case '365d':
                    startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
                    break;
                default:
                    startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
            }

            console.log(`📊 Getting XP analytics for period: ${period}`);

            const dailyXP = await XPLog.aggregate([
                {
                    $match: {
                        userId: userId,
                        createdAt: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" }
                        },
                        totalXP: { $sum: '$delta' },
                        positiveXP: {
                            $sum: {
                                $cond: [{ $gt: ['$delta', 0] }, '$delta', 0]
                            }
                        },
                        activities: { $sum: 1 },
                        problemsSolved: {
                            $sum: {
                                $cond: [{ $eq: ['$type', 'problem_solved'] }, 1, 0]
                            }
                        },
                        hintsUsed: {
                            $sum: {
                                $cond: [{ $eq: ['$type', 'hint_used'] }, 1, 0]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            // Fill missing days
            const filledDailyXP = [];
            const currentDate = new Date(startDate);
            const today = new Date();
            
            while (currentDate <= today) {
                const dateString = currentDate.toISOString().split('T')[0];
                const existingData = dailyXP.find(d => d._id === dateString);
                
                filledDailyXP.push({
                    _id: dateString,
                    totalXP: existingData ? existingData.totalXP : 0,
                    positiveXP: existingData ? existingData.positiveXP : 0,
                    activities: existingData ? existingData.activities : 0,
                    problemsSolved: existingData ? existingData.problemsSolved : 0,
                    hintsUsed: existingData ? existingData.hintsUsed : 0,
                    date: new Date(currentDate)
                });
                
                currentDate.setDate(currentDate.getDate() + 1);
            }

            const xpByType = await XPLog.aggregate([
                {
                    $match: {
                        userId: userId,
                        createdAt: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: '$type',
                        totalXP: { $sum: '$delta' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { totalXP: -1 } }
            ]);

            const summary = {
                totalXPInPeriod: filledDailyXP.reduce((sum, day) => sum + Math.max(0, day.positiveXP), 0),
                totalActivities: xpByType.reduce((sum, type) => sum + type.count, 0),
                activeDays: filledDailyXP.filter(day => day.activities > 0).length,
                totalXPSpent: Math.abs(xpByType.reduce((sum, type) => sum + Math.min(0, type.totalXP), 0)),
                problemsSolvedInPeriod: filledDailyXP.reduce((sum, day) => sum + day.problemsSolved, 0),
                streakDaysInPeriod: filledDailyXP.filter(day => day.problemsSolved > 0).length,
                hintsUsedInPeriod: filledDailyXP.reduce((sum, day) => sum + day.hintsUsed, 0)
            };

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'XP analytics retrieved successfully',
                data: {
                    dailyXP: filledDailyXP,
                    xpByType,
                    period,
                    summary
                }
            });
        } catch (error) {
            console.error('Error in getXPAnalytics:', error);
            next(error);
        }
    }

    // UPDATED: Include email field for admin access
    async getLeaderboard(req, res, next) {
        try {
            const {
                timeframe = 'all',
                limit = 50,
                batchId
            } = req.query;

            console.log('🏆 Getting leaderboard with limit:', limit);

            // Get leaderboard with email field for admin access
            const leaderboard = await User.find()
                .select('name avatar email xp problemsSolved currentStreak role') // Added email and role
                .sort({ xp: -1 })
                .limit(parseInt(limit))
                .lean(); // Use lean for better performance

            const processedLeaderboard = leaderboard.map(user => ({
                _id: user._id,
                name: user.name || 'User',
                avatar: user.avatar,
                email: user.email, // Include email for admin access
                role: user.role || 'Student',
                xp: user.xp || 0,
                problemsSolved: user.problemsSolved || 0,
                currentStreak: user.currentStreak || 0
            }));

            console.log('✅ Leaderboard processed:', processedLeaderboard.length, 'users');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Leaderboard retrieved successfully',
                data: {
                    leaderboard: processedLeaderboard,
                    timeframe,
                    pagination: {
                        page: 1,
                        limit: parseInt(limit),
                        total: processedLeaderboard.length,
                        pages: 1
                    }
                }
            });
        } catch (error) {
            console.error('❌ Error in getLeaderboard:', error);
            next(error);
        }
    }

    async getGlobalXPStats(req, res, next) {
        try {
            const totalUsers = await User.countDocuments();
            const totalXPAwarded = await XPLog.aggregate([
                { 
                    $match: { delta: { $gt: 0 } }
                },
                { 
                    $group: { _id: null, total: { $sum: '$delta' } } 
                }
            ]);

            const topUsers = await User.find()
                .select('name avatar xp problemsSolved currentStreak')
                .sort({ xp: -1 })
                .limit(10);

            const xpDistribution = await User.aggregate([
                {
                    $bucket: {
                        groupBy: '$xp',
                        boundaries: [0, 100, 500, 1000, 2500, 5000, 10000, Infinity],
                        default: 'Other',
                        output: {
                            count: { $sum: 1 }
                        }
                    }
                }
            ]);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Global XP statistics retrieved successfully',
                data: {
                    totalUsers,
                    totalXPAwarded: totalXPAwarded[0]?.total || 0,
                    topUsers,
                    xpDistribution
                }
            });
        } catch (error) {
            console.error('Error in getGlobalXPStats:', error);
            next(error);
        }
    }
}

// Export a single instance
module.exports = new XPController();
