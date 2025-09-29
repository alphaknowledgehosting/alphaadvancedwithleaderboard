// services/xpService.js - Updated with proper problem ID storage
const mongoose = require('mongoose');
const XPLog = require('../models/XPLog');
const User = require('../models/User');

class XPService {
    constructor() {
        this.xpRules = {
            problem_solved: {
                'Easy': 50,
                'Medium': 100,
                'Hard': 200
            },
            hint_used: {
                first: -10,
                second: -15,
                third: -20,
                additional: -25
            },
            achievements: {
                first_problem: 50,
                problem_solver: 100,
                hint_master: 25,
                streak_keeper: 75
            }
        };
    }

    // UPDATED: Award problem solve XP with proper problem ID storage
    async awardProblemSolveXP(userId, problemId, difficulty, hintsUsedInput = 0) {
        try {
            console.log('🎯 XP Service - Problem Solve XP:', {
                userId, problemId, difficulty, hintsUsedInput
            });

            // CRITICAL: Get problem details first for proper description
            let problemTitle = 'Unknown Problem';
            let problemDifficulty = difficulty;
            
            try {
                const Problem = require('../models/Problem');
                const problem = await Problem.findById(problemId).select('title difficulty').lean();
                if (problem) {
                    problemTitle = problem.title;
                    problemDifficulty = problem.difficulty;
                    console.log('✅ Found problem for XP award:', problemTitle);
                } else {
                    console.warn('⚠️ Problem not found for ID:', problemId);
                }
            } catch (error) {
                console.warn('Could not fetch problem title:', error);
            }

            let baseXP = this.xpRules.problem_solved[difficulty] || 50;
            
            let hintsUsedCount = 0;
            if (Array.isArray(hintsUsedInput)) {
                hintsUsedCount = hintsUsedInput.length;
            } else if (typeof hintsUsedInput === 'number') {
                hintsUsedCount = hintsUsedInput;
            }

            let hintPenalty = 0;
            for (let i = 0; i < hintsUsedCount; i++) {
                if (i === 0) hintPenalty += this.xpRules.hint_used.first;
                else if (i === 1) hintPenalty += this.xpRules.hint_used.second;
                else if (i === 2) hintPenalty += this.xpRules.hint_used.third;
                else hintPenalty += this.xpRules.hint_used.additional;
            }

            const finalXP = Math.max(baseXP + hintPenalty, 10);

            // CRITICAL: Ensure problemId is properly converted to ObjectId
            const problemObjectId = mongoose.Types.ObjectId.isValid(problemId)
                ? new mongoose.Types.ObjectId(problemId)
                : new mongoose.Types.ObjectId(problemId.toString());

            // ENHANCED: Create XP log with problem name and proper ID storage
            const result = await this.awardXP(
                userId,
                'problem_solved',
                finalXP,
                `Solved: ${problemTitle}`, // Use actual problem name in description
                { 
                    problemId: problemObjectId, // Store in metadata as backup
                    difficulty: problemDifficulty, 
                    baseXP, 
                    hintPenalty,
                    hintsUsed: hintsUsedCount,
                    streakEligible: true,
                    logType: 'problem_solution',
                    problemTitle: problemTitle // Store title in metadata too
                },
                problemObjectId // Pass problemId as separate parameter
            );

            if (result.success) {
                console.log('✅ Problem solve XP awarded successfully with title:', problemTitle);
                console.log('✅ Problem ID stored:', problemObjectId);
                
                try {
                    await this.checkAchievements(userId, problemId, difficulty);
                } catch (achievementError) {
                    console.warn('⚠️ Achievement check failed:', achievementError);
                }
            }

            return { success: true, xpAwarded: finalXP, result };
        } catch (error) {
            console.error('❌ Problem solve XP error:', error);
            return { success: false, error: error.message };
        }
    }

    // UPDATED: Award hint usage XP with problem ID
    async deductHintXP(userId, problemId, hintIndex) {
        try {
            console.log('💡 XP Service - Deducting hint XP:', { userId, problemId, hintIndex });

            const xpCosts = [-10, -15, -20, -25]; // Progressive penalty
            const xpCost = xpCosts[hintIndex] || -25;

            // Get problem title for proper description
            let problemTitle = 'Unknown Problem';
            try {
                const Problem = require('../models/Problem');
                const problem = await Problem.findById(problemId).select('title').lean();
                if (problem) {
                    problemTitle = problem.title;
                }
            } catch (error) {
                console.warn('Could not fetch problem title for hint:', error);
            }

            const problemObjectId = mongoose.Types.ObjectId.isValid(problemId)
                ? new mongoose.Types.ObjectId(problemId)
                : new mongoose.Types.ObjectId(problemId.toString());

            const result = await this.awardXP(
                userId,
                'hint_used',
                xpCost,
                `Used hint ${hintIndex + 1} for: ${problemTitle}`,
                {
                    problemId: problemObjectId,
                    hintIndex,
                    hintNumber: hintIndex + 1,
                    problemTitle: problemTitle
                },
                problemObjectId
            );

            console.log('✅ Hint XP deducted:', xpCost, 'for problem:', problemTitle);
            return result;
        } catch (error) {
            console.error('❌ Hint XP deduction error:', error);
            return { success: false, error: error.message };
        }
    }

    // UPDATED: Base awardXP method with proper problem ID handling
    async awardXP(userId, type, amount, description, metadata = {}, problemId = null) {
        try {
            console.log('📋 XP Service - Awarding XP:', {
                userId, type, amount, description, hasProblemId: !!problemId
            });

            const userObjectId = mongoose.Types.ObjectId.isValid(userId) 
                ? new mongoose.Types.ObjectId(userId) 
                : new mongoose.Types.ObjectId(userId.toString());

            // ENHANCED: XP log data with proper structure
            let xpLogData = {
                userId: userObjectId,
                delta: amount,
                description,
                type,
                metadata: {
                    ...metadata,
                    timestamp: new Date(),
                    version: '2.0'
                },
                createdAt: new Date()
            };

            // CRITICAL: Add problemId to both direct field and metadata
            if (problemId) {
                const problemObjectId = mongoose.Types.ObjectId.isValid(problemId)
                    ? new mongoose.Types.ObjectId(problemId)
                    : new mongoose.Types.ObjectId(problemId.toString());
                    
                xpLogData.problemId = problemObjectId; // Direct field for easy querying
                xpLogData.metadata.problemId = problemObjectId; // Backup in metadata
                
                console.log('📌 Storing problemId in XP log:', problemObjectId);
            }

            console.log('📋 Creating XP log with structure:', {
                userId: xpLogData.userId,
                type: xpLogData.type,
                delta: xpLogData.delta,
                description: xpLogData.description,
                hasProblemId: !!xpLogData.problemId,
                hasMetadataProblemId: !!xpLogData.metadata.problemId
            });

            const xpLog = new XPLog(xpLogData);
            await xpLog.save();
            
            console.log('✅ XP Log saved successfully with ID:', xpLog._id);
            console.log('✅ Stored problemId:', xpLog.problemId);

            // Update user's total XP
            const updatedUser = await User.findByIdAndUpdate(
                userObjectId,
                { $inc: { xp: amount } },
                { new: true }
            );

            return {
                success: true,
                amount,
                newTotal: updatedUser.xp,
                logId: xpLog._id,
                problemId: xpLog.problemId
            };
        } catch (error) {
            console.error('❌ XP award error:', error);
            return { success: false, error: error.message };
        }
    }

    // Check achievements method
    async checkAchievements(userId, problemId, difficulty) {
        try {
            // First problem achievement
            const problemsSolved = await User.findById(userId).select('problemsSolved');
            if (problemsSolved && problemsSolved.problemsSolved === 1) {
                await this.awardXP(
                    userId,
                    'achievement',
                    this.xpRules.achievements.first_problem,
                    'First problem solved!',
                    { 
                        achievementId: 'first_problem',
                        achievementName: 'First Steps'
                    }
                );
            }

            // Problem solver milestones
            const milestones = [5, 10, 25, 50, 100];
            if (milestones.includes(problemsSolved.problemsSolved)) {
                await this.awardXP(
                    userId,
                    'achievement',
                    this.xpRules.achievements.problem_solver,
                    `Solved ${problemsSolved.problemsSolved} problems!`,
                    {
                        achievementId: `problems_${problemsSolved.problemsSolved}`,
                        achievementName: `Problem Solver ${problemsSolved.problemsSolved}`
                    }
                );
            }
        } catch (error) {
            console.error('Achievement check error:', error);
        }
    }
}

module.exports = new XPService();
