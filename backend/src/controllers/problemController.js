// controllers/problemController.js
const Problem = require('../models/Problem');
const Section = require('../models/Section');
const SubSection = require('../models/SubSection');
const Course = require('../models/Course');
const Submission = require('../models/Submission');
const User = require('../models/User');
const pistonService = require('../services/pistonService');
const xpService = require('../services/xpService');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');
const mongoose = require('mongoose');

class ProblemController {
    constructor() {
        const methodNames = Object.getOwnPropertyNames(Object.getPrototypeOf(this));
        for (const name of methodNames) {
            if (name !== 'constructor' && typeof this[name] === 'function') {
                this[name] = this[name].bind(this);
            }
        }
    }

    // UPDATED: Combine starter code with driver code (LeetCode style)
    combineCode(starterCode, driverCode, language) {
        try {
            console.log(`🔗 Combining codes for ${language}`);
            
            // Replace {USER_CODE} placeholder in driver code with starter code
            let combinedCode = driverCode.replace('{USER_CODE}', starterCode);
            
            console.log('✅ Code combination successful');
            console.log('📝 Combined code preview:', combinedCode.substring(0, 200) + '...');
            
            return combinedCode;
        } catch (error) {
            console.error('❌ Code combination failed:', error);
            throw new Error('Failed to combine starter code with driver code');
        }
    }

    // Get user submissions by problems with proper submission counts
    async getUserSubmissionsByProblems(req, res, next) {
        try {
            const { problemIds } = req.body;
            const userId = req.user.id;

            console.log('📋 Getting user submissions for problems:', problemIds);
            console.log('👤 User ID:', userId);

            if (!problemIds || !Array.isArray(problemIds)) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Problem IDs array is required'
                });
            }

            const allSubmissions = await Submission.find({
                userId: new mongoose.Types.ObjectId(userId),
                problemId: { $in: problemIds.map(id => new mongoose.Types.ObjectId(id)) }
            }).sort({ createdAt: -1 }).lean();

            console.log('📊 Found total submissions:', allSubmissions.length);

            const problemSubmissionData = {};
            const submissionCounts = {};

            problemIds.forEach(problemId => {
                submissionCounts[problemId] = 0;
                problemSubmissionData[problemId] = null;
            });

            allSubmissions.forEach(submission => {
                const problemId = submission.problemId.toString();
                
                submissionCounts[problemId] = (submissionCounts[problemId] || 0) + 1;
                
                if (!problemSubmissionData[problemId]) {
                    problemSubmissionData[problemId] = {
                        ...submission,
                        submissionCount: 0
                    };
                }
            });

            Object.keys(problemSubmissionData).forEach(problemId => {
                if (problemSubmissionData[problemId]) {
                    problemSubmissionData[problemId].submissionCount = submissionCounts[problemId];
                }
            });

            console.log('📈 Submission counts per problem:', submissionCounts);

            const submissionMap = {};
            Object.keys(problemSubmissionData).forEach(problemId => {
                if (problemSubmissionData[problemId]) {
                    submissionMap[problemId] = problemSubmissionData[problemId];
                }
            });

            console.log('✅ Returning submission data for', Object.keys(submissionMap).length, 'problems');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'User submissions retrieved successfully',
                data: { 
                    submissions: submissionMap,
                    submissionCounts: submissionCounts
                }
            });
        } catch (error) {
            console.error('❌ Error in getUserSubmissionsByProblems:', error);
            next(error);
        }
    }

    // Get problems using schema's successRate field directly
    async getProblems(req, res, next) {
        try {
            const {
                page = 1,
                limit = 10,
                difficulty,
                tags,
                courseId,
                sectionId,
                subsectionId,
                search
            } = req.query;

            const query = { isVisible: true };
            
            if (difficulty) query.difficulty = difficulty;
            if (courseId) query.courseId = courseId;
            if (sectionId) query.sectionId = sectionId;
            if (subsectionId) query.subsectionId = subsectionId;
            if (tags) query.tags = { $in: tags.split(',') };
            if (search) {
                query.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { statement: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (page - 1) * limit;
            
            console.log('🔍 Problem query:', query);
            
            const problems = await Problem.find(query)
                .select('title difficulty tags xpReward successRate courseId createdAt')
                .populate('courseId', 'title')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean();

            console.log('📋 Found problems:', problems.length);

            if (problems.length === 0) {
                const total = await Problem.countDocuments(query);
                return res.status(HTTP_STATUS.OK).json({
                    success: true,
                    message: 'Problems retrieved successfully',
                    data: {
                        problems: [],
                        pagination: {
                            page: parseInt(page),
                            limit: parseInt(limit),
                            total,
                            pages: Math.ceil(total / limit)
                        }
                    }
                });
            }

            const problemIds = problems.map(p => p._id);
            
            console.log('📊 Getting submission counts for problem IDs:', problemIds);

            const submissionCounts = await Submission.aggregate([
                { 
                    $match: { 
                        problemId: { $in: problemIds }
                    } 
                },
                {
                    $group: {
                        _id: '$problemId',
                        totalSubmissions: { $sum: 1 }
                    }
                }
            ]);

            console.log('📈 Submission counts result:', submissionCounts.length, 'problems with submissions');

            const submissionCountMap = {};
            submissionCounts.forEach(stat => {
                const problemId = stat._id.toString();
                submissionCountMap[problemId] = stat.totalSubmissions || 0;
                console.log(`📊 Problem ${problemId}: ${stat.totalSubmissions} total submissions`);
            });

            const enhancedProblems = problems.map(problem => {
                const problemId = problem._id.toString();
                const totalSubmissions = submissionCountMap[problemId] || 0;

                return {
                    ...problem,
                    totalSubmissions: totalSubmissions,
                    successRate: problem.successRate || 0,
                    courseTitle: problem.courseId?.title
                };
            });

            const total = await Problem.countDocuments(query);

            console.log('✅ Sample enhanced problem (using schema successRate):', enhancedProblems[0] ? {
                title: enhancedProblems.title,
                totalSubmissions: enhancedProblems.totalSubmissions,
                successRate: enhancedProblems.successRate,
                schemaSuccessRate: enhancedProblems.successRate
            } : 'No problems found');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Problems retrieved successfully',
                data: {
                    problems: enhancedProblems,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            console.error('❌ Error in getProblems:', error);
            next(error);
        }
    }

    // Update problem success rate in schema
    async updateProblemSuccessRate(problemId) {
        try {
            console.log(`[SUCCESS RATE] Calculating for problem ${problemId}`);
            
            const allSubmissions = await Submission.find({ problemId })
                .sort({ userId: 1, createdAt: -1 })
                .lean();

            console.log(`[SUCCESS RATE] Found ${allSubmissions.length} total submissions`);

            if (allSubmissions.length === 0) {
                console.log(`[SUCCESS RATE] No submissions found, setting success rate to 0`);
                await Problem.findByIdAndUpdate(problemId, { 
                    $set: { 
                        successRate: 0
                    } 
                });
                return {
                    successRate: 0,
                    totalUniqueUsers: 0,
                    usersWithAccepted: 0,
                    totalSubmissions: 0
                };
            }

            const userLatestSubmissions = new Map();
            
            allSubmissions.forEach(submission => {
                const userId = submission.userId.toString();
                if (!userLatestSubmissions.has(userId)) {
                    userLatestSubmissions.set(userId, submission);
                }
            });

            console.log(`[SUCCESS RATE] Found ${userLatestSubmissions.size} unique users`);

            let usersWithAcceptedLatest = 0;
            userLatestSubmissions.forEach(submission => {
                if (submission.verdict === 'Accepted') {
                    usersWithAcceptedLatest++;
                }
            });

            const totalUniqueUsers = userLatestSubmissions.size;
            
            let successRate = 0;
            if (totalUniqueUsers > 0) {
                successRate = (usersWithAcceptedLatest / totalUniqueUsers) * 100;
                successRate = Math.round(successRate * 10) / 10;
                successRate = Math.min(100, Math.max(0, successRate));
            }
            
            console.log(`[SUCCESS RATE] Calculation: ${usersWithAcceptedLatest}/${totalUniqueUsers} = ${successRate}%`);
            
            await Problem.findByIdAndUpdate(problemId, {
                $set: { 
                    successRate: successRate
                }
            });
            
            console.log(`[SUCCESS RATE] ✅ Problem schema updated with success rate: ${successRate}%`);
            
            return {
                successRate,
                totalUniqueUsers,
                usersWithAccepted: usersWithAcceptedLatest,
                totalSubmissions: allSubmissions.length
            };
            
        } catch (error) {
            console.error('[SUCCESS RATE] ❌ Error:', error);
            throw error;
        }
    }

    async getUserHintsUsed(userId, problemId) {
        try {
            const XPLog = require('../models/XPLog');
            const hintLogs = await XPLog.find({
                userId: new mongoose.Types.ObjectId(userId),
                'metadata.problemId': new mongoose.Types.ObjectId(problemId),
                type: 'hint_used'
            }).lean();

            return hintLogs.length;
        } catch (error) {
            console.error('Error getting user hints used:', error);
            return 0;
        }
    }

    // Create new problem with LeetCode-style code templates
    async createProblem(req, res, next) {
        try {
            const { sectionId, subsectionId, codeTemplates } = req.body;
            
            console.log('🆕 Creating problem with code templates:', codeTemplates?.length || 0);
            
            let courseId;
            if (subsectionId) {
                const subsection = await SubSection.findById(subsectionId).populate('sectionId');
                if (!subsection) {
                    return res.status(HTTP_STATUS.NOT_FOUND).json({
                        success: false,
                        message: 'Subsection not found'
                    });
                }
                courseId = subsection.sectionId.courseId;
            } else if (sectionId) {
                const section = await Section.findById(sectionId);
                if (!section) {
                    return res.status(HTTP_STATUS.NOT_FOUND).json({
                        success: false,
                        message: 'Section not found'
                    });
                }
                courseId = section.courseId;
            } else {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Either sectionId or subsectionId is required'
                });
            }

            // Validate code templates structure
            if (codeTemplates && Array.isArray(codeTemplates)) {
                for (const template of codeTemplates) {
                    if (!template.starterCode || !template.driverCode) {
                        return res.status(HTTP_STATUS.BAD_REQUEST).json({
                            success: false,
                            message: 'Each code template must have both starterCode and driverCode'
                        });
                    }
                }
            }

            const problemData = {
                ...req.body,
                courseId,
                createdBy: req.user.id,
                // Ensure code templates are properly formatted for LeetCode style
                codeTemplates: codeTemplates || []
            };

            console.log('💾 Saving problem with data structure:', {
                title: problemData.title,
                codeTemplatesCount: problemData.codeTemplates.length,
                testCasesCount: problemData.testCases?.length || 0
            });

            const problem = new Problem(problemData);
            await problem.save();

            if (subsectionId) {
                await SubSection.findByIdAndUpdate(
                    subsectionId,
                    { $push: { problems: problem._id } }
                );
            } else if (sectionId) {
                await Section.findByIdAndUpdate(
                    sectionId,
                    { $push: { problems: problem._id } }
                );
            }

            if (logger && logger.logActivity) {
                logger.logActivity(req.user.id, 'problem_created', 'problem', { 
                    problemId: problem._id,
                    courseId: courseId
                });
            }

            console.log('✅ Problem created successfully:', problem._id);

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { problem }
            });
        } catch (error) {
            console.error('❌ Problem creation error:', error);
            next(error);
        }
    }

    // UPDATED: Get single problem - return LeetCode style templates
    async getProblem(req, res, next) {
        try {
            const { id } = req.params;

            console.log('🔍 Getting problem details for:', id);

            const problem = await Problem.findById(id)
                .populate('courseId', 'title')
                .populate('sectionId', 'title courseId')
                .populate('subsectionId', 'title sectionId')
                .populate('editorials')
                .populate('createdBy', 'name');

            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            let userSubmissions = [];
            if (req.user) {
                userSubmissions = await Submission.find({
                    userId: req.user.id,
                    problemId: id
                }).sort({ createdAt: -1 }).limit(10);
            }

            // LEETCODE STYLE: Transform templates for frontend
            const leetCodeStyleTemplates = problem.codeTemplates.map(template => {
                console.log(`🔧 Processing template for ${template.language}`);
                
                return {
                    language: template.language,
                    functionName: template.functionName,
                    // EDITABLE: What student can modify
                    starterCode: template.starterCode,
                    // VISIBLE BUT READ-ONLY: Driver code shown to student
                    driverCode: template.driverCode,
                    // HIDDEN: Admin's complete solution
                    solutionCode: template.solutionCode,
                    // METADATA
                    isLeetCodeStyle: true,
                    canEditStarterCode: true,
                    canEditDriverCode: false
                };
            });

            const problemForStudent = {
                ...problem.toObject(),
                codeTemplates: leetCodeStyleTemplates
            };

            console.log('✅ Problem retrieved with', leetCodeStyleTemplates.length, 'LeetCode-style templates');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Problem retrieved successfully',
                data: { 
                    problem: problemForStudent,
                    userSubmissions
                }
            });
        } catch (error) {
            console.error('❌ Get problem error:', error);
            next(error);
        }
    }

    // Update problem
    async updateProblem(req, res, next) {
        try {
            const { id } = req.params;
            const updates = req.body;

            console.log('🔄 Updating problem:', id);
            console.log('📝 Update data includes code templates:', !!updates.codeTemplates);

            const problem = await Problem.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            );

            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            if (logger && logger.logActivity) {
                logger.logActivity(req.user.id, 'problem_updated', 'problem', { problemId: id });
            }

            console.log('✅ Problem updated successfully');

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { problem }
            });
        } catch (error) {
            console.error('❌ Problem update error:', error);
            next(error);
        }
    }

    // Delete problem
    async deleteProblem(req, res, next) {
        try {
            const { id } = req.params;

            const problem = await Problem.findById(id);
            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            if (problem.subsectionId) {
                await SubSection.findByIdAndUpdate(
                    problem.subsectionId,
                    { $pull: { problems: id } }
                );
            } else if (problem.sectionId) {
                await Section.findByIdAndUpdate(
                    problem.sectionId,
                    { $pull: { problems: id } }
                );
            }

            await Submission.deleteMany({ problemId: id });
            await Problem.findByIdAndDelete(id);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Submit solution - combines starter code with driver code
    async submitSolution(req, res, next) {
        console.log('\n🚀 LEETCODE STYLE SUBMISSION - COMBINING STARTER + DRIVER CODE');
        
        try {
            const { id } = req.params;
            const { code: starterCode, language } = req.body; // Only starter code from frontend
            const userId = req.user.id;

            console.log('📋 Submit solution params:', {
                problemId: id,
                userId,
                language,
                starterCodeLength: starterCode ? starterCode.length : 0
            });

            const problem = await Problem.findById(id);
            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            console.log('✅ Problem found:', problem.title);

            // Find the template for the selected language
            const template = problem.codeTemplates.find(t => t.language === language);
            if (!template) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: `No template found for language: ${language}`
                });
            }

            // Combine starter code with driver code
            const completeCode = this.combineCode(starterCode, template.driverCode, language);

            console.log('🔗 Code combination completed');
            console.log('📝 Starter code preview:', starterCode.substring(0, 100) + '...');
            console.log('🚗 Driver code preview:', template.driverCode.substring(0, 100) + '...');

            const previousSubmission = await Submission.findOne({
                userId,
                problemId: id
            }).sort({ createdAt: -1 });

            const previousStatus = previousSubmission?.verdict === 'Accepted';
            const isFirstSubmission = !previousSubmission;

            const submission = new Submission({
                userId,
                problemId: id,
                code: completeCode, // Store complete combined code
                language,
                verdict: 'Pending',
                createdAt: new Date()
            });

            // Execute the complete combined code
            console.log('🧪 Executing complete combined code on test cases...');
            const testResults = await pistonService.runTestCasesDirectly(
                language, 
                completeCode,
                problem.testCases
            );

            const passedTests = testResults.filter(r => r.passed).length;
            const totalTests = testResults.length;
            const newStatus = passedTests === totalTests;

            console.log(`📊 Test results: ${passedTests}/${totalTests} passed`);

            let user = await User.findById(userId);
            if (!user) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const hasSolvedBefore = user.solvedProblems?.some(pId => pId.toString() === id.toString());
            let xpAwardResult = null;

            if (newStatus) {
                submission.verdict = 'Accepted';
                
                if (!hasSolvedBefore) {
                    const hintsUsed = await this.getUserHintsUsed(userId, id);
                    
                    console.log('🎯 Awarding XP for problem solve:', {
                        problemId: id,
                        problemTitle: problem.title,
                        difficulty: problem.difficulty,
                        hintsUsed
                    });
                    
                    try {
                        xpAwardResult = await xpService.awardProblemSolveXP(
                            userId, 
                            id,
                            problem.difficulty, 
                            hintsUsed
                        );
                        
                        if (xpAwardResult.success) {
                            user = await User.findById(userId);
                            console.log('✅ XP awarded:', xpAwardResult.xpAwarded);
                        }
                    } catch (xpError) {
                        console.error('❌ XP Service error:', xpError);
                    }
                    
                    user.problemsSolved = (user.problemsSolved || 0) + 1;
                    user.solvedProblems = user.solvedProblems || [];
                    user.solvedProblems.push(problem._id);
                }

                user.totalSubmissions = (user.totalSubmissions || 0) + 1;
                user.accuracy = (user.problemsSolved / user.totalSubmissions) * 100;

                // Streak logic
                const now = new Date();
                const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
                
                const lastActive = user.lastActive ? new Date(user.lastActive) : null;
                const lastActiveUTC = lastActive ? 
                    new Date(Date.UTC(lastActive.getUTCFullYear(), lastActive.getUTCMonth(), lastActive.getUTCDate())) : null;

                if (!lastActiveUTC) {
                    user.currentStreak = 1;
                } else {
                    const daysDiff = Math.floor((todayUTC - lastActiveUTC) / (24 * 60 * 60 * 1000));
                    
                    if (daysDiff === 0) {
                        // Same day
                    } else if (daysDiff === 1) {
                        user.currentStreak = (user.currentStreak || 0) + 1;
                    } else if (daysDiff === 2) {
                        // 1-day gap, maintain streak
                    } else {
                        user.currentStreak = 1;
                    }
                }
                
                user.lastActive = now;
                
            } else {
                submission.verdict = 'Wrong Answer';
                user.totalSubmissions = (user.totalSubmissions || 0) + 1;
                user.accuracy = user.problemsSolved > 0 ? (user.problemsSolved / user.totalSubmissions) * 100 : 0;
            }

            await submission.save();
            await user.save();

            const statusChanged = previousStatus !== newStatus;
            if (isFirstSubmission || statusChanged) {
                try {
                    await this.updateProblemSuccessRate(id);
                } catch (successRateError) {
                    console.error('⚠️ Success rate update failed:', successRateError);
                }
            }

            console.log('✅ LEETCODE STYLE SUBMISSION COMPLETED');
            console.log('🎉 Result:', newStatus ? 'ACCEPTED' : 'WRONG ANSWER');

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: 'Solution submitted successfully',
                data: {
                    submission: {
                        id: submission._id,
                        verdict: submission.verdict,
                        passed: passedTests,
                        total: totalTests,
                        testResults
                    },
                    xpInfo: {
                        xpAwarded: newStatus && !hasSolvedBefore,
                        xpAmount: xpAwardResult?.xpAwarded || 0,
                        currentXP: user.xp || 0,
                        problemsSolved: user.problemsSolved || 0,
                        problemId: id
                    },
                    streakInfo: {
                        currentStreak: user.currentStreak || 0,
                        lastActive: user.lastActive,
                        streakUpdated: newStatus && !hasSolvedBefore,
                        calculationMethod: 'UTC_normalized'
                    }
                }
            });
            
        } catch (error) {
            console.error('❌ LEETCODE STYLE SUBMISSION ERROR:', error);
            next(error);
        }
    }

    // Get hint method with proper problem ID storage
    async getHint(req, res, next) {
        try {
            const { id } = req.params;
            const { hintIndex } = req.body;
            const userId = req.user.id;

            console.log('💡 Getting hint:', {
                problemId: id,
                userId,
                hintIndex
            });

            const problem = await Problem.findById(id);
            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            if (hintIndex >= problem.hints.length) {
                return res.status(HTTP_STATUS.BAD_REQUEST).json({
                    success: false,
                    message: 'Hint not available'
                });
            }

            const hint = problem.hints[hintIndex];
            
            try {
                console.log('💰 Deducting XP for hint with problemId:', id);
                await xpService.deductHintXP(userId, id, hintIndex);
                console.log('✅ Hint XP deducted successfully for problem:', problem.title);
            } catch (hintXPError) {
                console.error('⚠️ Hint XP deduction failed:', hintXPError);
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Hint retrieved successfully',
                data: {
                    hint: hint.content,
                    xpCost: hint.xpCost,
                    problemId: id
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // UPDATED: Execute code for testing - combines starter + driver code
    async executeCode(req, res, next) {
        try {
            const { code: starterCode, language, input = '', problemId } = req.body;

            console.log('🔧 Executing LeetCode style code for', language);
            console.log('📝 Starter code preview:', starterCode.substring(0, 150) + '...');

            let completeCode = starterCode;

            // If problemId is provided, combine with driver code
            if (problemId) {
                const problem = await Problem.findById(problemId);
                if (problem) {
                    const template = problem.codeTemplates.find(t => t.language === language);
                    if (template && template.driverCode) {
                        completeCode = this.combineCode(starterCode, template.driverCode, language);
                        console.log('🔗 Combined with driver code for testing');
                    }
                }
            }
            
            const result = await pistonService.executeCode(language, completeCode, input);

            res.status(HTTP_STATUS.OK).json({
                success: result.success,
                message: result.success ? 'Code executed successfully' : 'Code execution failed',
                data: {
                    compile: result.compile,
                    run: result.run,
                    output: result.run.stdout,
                    error: result.run.stderr,
                    exitCode: result.run.code,
                    signal: result.run.signal,
                    executionTime: result.executionTime,
                    memoryUsed: result.memoryUsed
                }
            });
        } catch (error) {
            console.error('❌ Code execution error:', error);
            next(error);
        }
    }

    // Get user's submission history for a problem
    async getSubmissions(req, res, next) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const submissions = await Submission.find({
                userId,
                problemId: id
            }).sort({ createdAt: -1 });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submissions retrieved successfully',
                data: { submissions }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get problem statistics for admin
    async getProblemStats(req, res, next) {
        try {
            const { id } = req.params;

            const problem = await Problem.findById(id);
            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            const stats = await Submission.aggregate([
                { $match: { problemId: new mongoose.Types.ObjectId(id) } },
                {
                    $group: {
                        _id: null,
                        totalSubmissions: { $sum: 1 },
                        uniqueUsers: { $addToSet: '$userId' },
                        verdicts: {
                            $push: '$verdict'
                        }
                    }
                }
            ]);

            const verdictCounts = {};
            if (stats.length > 0) {
                stats[0].verdicts.forEach(verdict => {
                    verdictCounts[verdict] = (verdictCounts[verdict] || 0) + 1;
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Problem statistics retrieved successfully',
                data: {
                    problem: {
                        title: problem.title,
                        difficulty: problem.difficulty,
                        successRate: problem.successRate
                    },
                    statistics: {
                        totalSubmissions: stats.length > 0 ? stats[0].totalSubmissions : 0,
                        uniqueUsers: stats.length > 0 ? stats.uniqueUsers.length : 0,
                        verdictBreakdown: verdictCounts
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Bulk update success rates for all problems
    async bulkUpdateSuccessRates(req, res, next) {
        try {
            const problems = await Problem.find({ isVisible: true }).select('_id title');
            const results = [];

            for (const problem of problems) {
                try {
                    const stats = await this.updateProblemSuccessRate(problem._id);
                    results.push({
                        problemId: problem._id,
                        title: problem.title,
                        successRate: stats.successRate,
                        status: 'updated'
                    });
                } catch (error) {
                    results.push({
                        problemId: problem._id,
                        title: problem.title,
                        status: 'error',
                        error: error.message
                    });
                }
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Bulk success rate update completed',
                data: {
                    processed: results.length,
                    successful: results.filter(r => r.status === 'updated').length,
                    failed: results.filter(r => r.status === 'error').length,
                    results: results
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ProblemController();
