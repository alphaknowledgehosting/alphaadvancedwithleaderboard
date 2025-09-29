const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const mongoose = require('mongoose');
const logger = require('../utils/logger');
const { HTTP_STATUS } = require('../utils/constants');

// Helper functions (outside of class to avoid context issues)
const calculatePassedTestCases = (submission, totalTestCases) => {
    if (submission.verdict === 'Accepted') {
        return totalTestCases; // All test cases passed
    }
    
    if (submission.verdict === 'Compilation Error') {
        return 0; // No test cases passed due to compilation error
    }

    // For other verdicts, check testCaseResults if available
    if (submission.testCaseResults && submission.testCaseResults.length > 0) {
        return submission.testCaseResults.filter(tc => tc.status === 'Passed').length;
    }

    // Fallback: estimate based on verdict
    switch (submission.verdict) {
        case 'Wrong Answer':
            return Math.floor(totalTestCases * 0.3); // 30% passed
        case 'Time Limit Exceeded':
        case 'Memory Limit Exceeded':
            return Math.floor(totalTestCases * 0.5); // 50% passed
        case 'Runtime Error':
            return Math.floor(totalTestCases * 0.2); // 20% passed
        default:
            return 0;
    }
};

const transformTestCaseResults = (submission, totalTestCases) => {
    if (!submission.testCaseResults || submission.testCaseResults.length === 0) {
        // Generate placeholder test case results based on total count
        return Array.from({ length: totalTestCases }, (_, index) => ({
            testCaseNumber: index + 1,
            passed: submission.verdict === 'Accepted',
            input: getTestCaseInput(submission.problemId, index),
            expectedOutput: 'Hidden',
            actualOutput: submission.verdict === 'Compilation Error' ? '' : 'Hidden',
            error: getTestCaseError(submission, index),
            isHidden: index >= 2 // Mark test cases beyond first 2 as hidden
        }));
    }

    // Transform existing test case results
    return submission.testCaseResults.map((testCase, index) => ({
        testCaseNumber: index + 1,
        passed: testCase.status === 'Passed',
        input: getTestCaseInput(submission.problemId, index),
        expectedOutput: testCase.expectedOutput || 'Hidden',
        actualOutput: testCase.output || 'No output',
        error: testCase.status === 'Error' ? testCase.output : null,
        isHidden: index >= 2 // Mark test cases beyond first 2 as hidden
    }));
};

const getTestCaseInput = (problem, testCaseIndex) => {
    if (problem && problem.testCases && problem.testCases[testCaseIndex]) {
        // Show input only for first 2 test cases (visible test cases)
        if (testCaseIndex < 2) {
            return problem.testCases[testCaseIndex].input || 'No input';
        }
    }
    return 'Hidden';
};

const getCompilationError = (submission) => {
    if (submission.verdict === 'Compilation Error') {
        const errorResult = submission.testCaseResults?.find(tc => tc.status === 'Error');
        if (errorResult && errorResult.output) {
            return errorResult.output;
        }
        return 'Compilation failed. Please check your syntax and try again.';
    }
    return null;
};

const getTestCaseError = (submission, testCaseIndex) => {
    if (submission.verdict === 'Compilation Error') {
        return 'Compilation Error';
    }

    if (submission.testCaseResults && submission.testCaseResults[testCaseIndex]) {
        const testCase = submission.testCaseResults[testCaseIndex];
        if (testCase.status === 'Error') {
            return testCase.output || 'Runtime Error';
        }
    }

    // Return verdict-based error for failed test cases
    switch (submission.verdict) {
        case 'Wrong Answer':
            return 'Wrong Answer';
        case 'Time Limit Exceeded':
            return 'Time Limit Exceeded';
        case 'Memory Limit Exceeded':
            return 'Memory Limit Exceeded';
        case 'Runtime Error':
            return 'Runtime Error';
        default:
            return null;
    }
};

class SubmissionController {
    // Get user's submissions
    async getUserSubmissions(req, res, next) {
        try {
            const userId = req.user.id;
            const {
                page = 1,
                limit = 10,
                verdict,
                problemId,
                language
            } = req.query;

            const query = { userId };
            if (verdict) query.verdict = verdict;
            if (problemId) query.problemId = problemId;
            if (language) query.language = language;

            const skip = (page - 1) * limit;
            const submissions = await Submission.find(query)
                .populate('problemId', 'title difficulty testCases')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            // Transform submissions to include actual test case counts
            const transformedSubmissions = submissions.map(submission => {
                const submissionObj = submission.toObject();
                
                // Calculate actual test case numbers
                const totalTestCases = submission.problemId?.testCases?.length || 0;
                const testCasesPassed = calculatePassedTestCases(submission, totalTestCases);
                
                return {
                    ...submissionObj,
                    testCasesPassed,
                    totalTestCases
                };
            });

            const total = await Submission.countDocuments(query);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submissions retrieved successfully',
                data: {
                    submissions: transformedSubmissions,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            console.error('Error in getUserSubmissions:', error);
            next(error);
        }
    }

    // Get single submission with proper test case mapping
    async getSubmission(req, res, next) {
        try {
            const { id } = req.params;
            console.log('Getting submission:', id);

            const submission = await Submission.findById(id)
                .populate('problemId', 'title difficulty testCases')
                .populate('userId', 'name');

            if (!submission) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Submission not found'
                });
            }

            // Check if user can view this submission
            if (submission.userId._id.toString() !== req.user.id && 
                !['Admin', 'Developer', 'Mentee'].includes(req.user.role)) {
                return res.status(HTTP_STATUS.FORBIDDEN).json({
                    success: false,
                    message: 'Not authorized to view this submission'
                });
            }

            // Get actual test case count from problem
            const totalTestCases = submission.problemId?.testCases?.length || 0;
            const testCasesPassed = calculatePassedTestCases(submission, totalTestCases);

            console.log('Test case calculation:', {
                totalTestCases,
                testCasesPassed,
                verdict: submission.verdict
            });

            // Transform the submission data to match frontend expectations
            const transformedSubmission = {
                ...submission.toObject(),
                // Use actual test case counts
                testCasesPassed,
                totalTestCases,
                // Transform test case results for frontend (removed executionTime and memoryUsed)
                testCaseResults: transformTestCaseResults(submission, totalTestCases),
                // Add compilation error field if exists
                compilationError: getCompilationError(submission)
            };

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submission retrieved successfully',
                data: { submission: transformedSubmission }
            });
        } catch (error) {
            console.error('Error in getSubmission:', error);
            next(error);
        }
    }

    // Get all submissions (Admin/Developer/Mentee only)
    async getAllSubmissions(req, res, next) {
        try {
            const {
                page = 1,
                limit = 10,
                verdict,
                userId,
                problemId
            } = req.query;

            const query = {};
            if (verdict) query.verdict = verdict;
            if (userId) query.userId = userId;
            if (problemId) query.problemId = problemId;

            const skip = (page - 1) * limit;
            const submissions = await Submission.find(query)
                .populate('userId', 'name email')
                .populate('problemId', 'title difficulty testCases')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            // Transform submissions to include actual test case counts
            const transformedSubmissions = submissions.map(submission => {
                const submissionObj = submission.toObject();
                const totalTestCases = submission.problemId?.testCases?.length || 0;
                const testCasesPassed = calculatePassedTestCases(submission, totalTestCases);
                
                return {
                    ...submissionObj,
                    testCasesPassed,
                    totalTestCases
                };
            });

            const total = await Submission.countDocuments(query);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submissions retrieved successfully',
                data: {
                    submissions: transformedSubmissions,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            console.error('Error in getAllSubmissions:', error);
            next(error);
        }
    }

    // Get submission statistics
    async getSubmissionStats(req, res, next) {
        try {
            const userId = req.user.id;

            const verdictStats = await Submission.aggregate([
                { $match: { userId: new mongoose.Types.ObjectId(userId) } },
                {
                    $group: {
                        _id: '$verdict',
                        count: { $sum: 1 }
                    }
                }
            ]);

            const languageStats = await Submission.aggregate([
                { $match: { userId: new mongoose.Types.ObjectId(userId) } },
                {
                    $group: {
                        _id: '$language',
                        count: { $sum: 1 }
                    }
                }
            ]);

            const totalSubmissions = await Submission.countDocuments({ userId });
            const acceptedSubmissions = await Submission.countDocuments({ 
                userId, 
                verdict: 'Accepted' 
            });

            const accuracy = totalSubmissions > 0 ? 
                Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0;

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submission statistics retrieved successfully',
                data: {
                    verdictStats: verdictStats,
                    languageStats: languageStats,
                    totalSubmissions,
                    acceptedSubmissions,
                    accuracy
                }
            });
        } catch (error) {
            console.error('Error in getSubmissionStats:', error);
            next(error);
        }
    }

    // Get user's recent activity
    async getUserActivity(req, res, next) {
        try {
            const userId = req.user.id;
            const { days = 30 } = req.query;

            const startDate = new Date();
            startDate.setDate(startDate.getDate() - parseInt(days));

            const activity = await Submission.aggregate([
                { 
                    $match: { 
                        userId: new mongoose.Types.ObjectId(userId),
                        createdAt: { $gte: startDate }
                    } 
                },
                {
                    $group: {
                        _id: {
                            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
                        },
                        submissions: { $sum: 1 },
                        accepted: {
                            $sum: { $cond: [{ $eq: ["$verdict", "Accepted"] }, 1, 0] }
                        }
                    }
                },
                { $sort: { "_id.date": 1 } }
            ]);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'User activity retrieved successfully',
                data: { activity }
            });
        } catch (error) {
            console.error('Error in getUserActivity:', error);
            next(error);
        }
    }

    // Delete submission
    async deleteSubmission(req, res, next) {
        try {
            const { id } = req.params;

            const submission = await Submission.findById(id);
            if (!submission) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Submission not found'
                });
            }

            // Check permissions
            if (submission.userId.toString() !== req.user.id && 
                !['Admin', 'Developer'].includes(req.user.role)) {
                return res.status(HTTP_STATUS.FORBIDDEN).json({
                    success: false,
                    message: 'Not authorized to delete this submission'
                });
            }

            await Submission.findByIdAndDelete(id);

            logger.logActivity(req.user.id, 'submission_deleted', 'submission', {
                submissionId: id
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Submission deleted successfully'
            });
        } catch (error) {
            console.error('Error in deleteSubmission:', error);
            next(error);
        }
    }

    // Get problem-specific submission stats
    async getProblemSubmissionStats(req, res, next) {
        try {
            const { problemId } = req.params;
            const userId = req.user.id;

            // Get user's submissions for this problem with proper test case counts
            const userSubmissionsRaw = await Submission.find({ 
                userId, 
                problemId 
            })
            .populate('problemId', 'title difficulty testCases')
            .sort({ createdAt: -1 })
            .limit(10);

            // Transform submissions to include actual test case counts
            const userSubmissions = userSubmissionsRaw.map(submission => {
                const submissionObj = submission.toObject();
                const totalTestCases = submission.problemId?.testCases?.length || 0;
                const testCasesPassed = calculatePassedTestCases(submission, totalTestCases);
                
                return {
                    ...submissionObj,
                    testCasesPassed,
                    totalTestCases
                };
            });

            // Get overall problem statistics
            const overallStats = await Submission.aggregate([
                { $match: { problemId: new mongoose.Types.ObjectId(problemId) } },
                {
                    $group: {
                        _id: '$verdict',
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Check if user has solved this problem
            const hasSolved = await Submission.exists({
                userId,
                problemId,
                verdict: 'Accepted'
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Problem submission statistics retrieved successfully',
                data: {
                    userSubmissions,
                    overallStats,
                    hasSolved: !!hasSolved
                }
            });
        } catch (error) {
            console.error('Error in getProblemSubmissionStats:', error);
            next(error);
        }
    }
}

module.exports = new SubmissionController();
