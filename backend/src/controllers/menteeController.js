const MenteeBatch = require('../models/MenteeBatch');
const User = require('../models/User');
const Submission = require('../models/Submission');
const XPLog = require('../models/XPLog');
const mailService = require('../services/mailService');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class MenteeController {
    // Create new batch
    async createBatch(req, res, next) {
        try {
            const menteeId = req.user.id;
            const batchData = {
                ...req.body,
                menteeId
            };

            const batch = new MenteeBatch(batchData);
            batch.generateJoinLink();
            await batch.save();

            logger.logActivity(menteeId, 'batch_created', 'batch', { batchId: batch._id });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { batch }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get mentee's batches
    async getBatches(req, res, next) {
        try {
            const menteeId = req.user.id;

            const batches = await MenteeBatch.find({ menteeId })
                .populate('students.userId', 'name email avatar xp')
                .populate('courses', 'title description')
                .sort({ createdAt: -1 });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Batches retrieved successfully',
                data: { batches }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get single batch details
    async getBatch(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId })
                .populate('students.userId', 'name email avatar xp lastActive')
                .populate('courses', 'title description coverImage');

            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Batch retrieved successfully',
                data: { batch }
            });
        } catch (error) {
            next(error);
        }
    }

    // Update batch
    async updateBatch(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;
            const updates = req.body;

            const batch = await MenteeBatch.findOneAndUpdate(
                { _id: id, menteeId },
                { $set: updates },
                { new: true, runValidators: true }
            );

            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { batch }
            });
        } catch (error) {
            next(error);
        }
    }

    // Delete batch
    async deleteBatch(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOneAndDelete({ _id: id, menteeId });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            // Remove batch from students
            await User.updateMany(
                { _id: { $in: batch.students.map(s => s.userId) } },
                { $pull: { batches: id } }
            );

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED
            });
        } catch (error) {
            next(error);
        }
    }

    // Get batch students with progress
    async getBatchStudents(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId })
                .populate('students.userId', 'name email avatar xp lastActive');

            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            // Get progress data for each student
            const studentsWithProgress = await Promise.all(
                batch.students.map(async (student) => {
                    const userId = student.userId._id;
                    
                    const totalSubmissions = await Submission.countDocuments({ userId });
                    const acceptedSubmissions = await Submission.countDocuments({ 
                        userId, 
                        verdict: 'Accepted' 
                    });
                    
                    const recentActivity = await XPLog.find({ userId })
                        .sort({ createdAt: -1 })
                        .limit(5);

                    return {
                        ...student.toObject(),
                        progress: {
                            totalSubmissions,
                            acceptedSubmissions,
                            accuracy: totalSubmissions > 0 ? 
                                (acceptedSubmissions / totalSubmissions * 100).toFixed(2) : 0,
                            recentActivity
                        }
                    };
                })
            );

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Batch students retrieved successfully',
                data: { 
                    batch: {
                        ...batch.toObject(),
                        students: studentsWithProgress
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get batch progress analytics
    async getBatchProgress(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            const studentIds = batch.students.map(s => s.userId);

            // Overall statistics
            const overallStats = await Submission.aggregate([
                { $match: { userId: { $in: studentIds } } },
                {
                    $group: {
                        _id: '$verdict',
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Weekly activity
            const weeklyActivity = await XPLog.aggregate([
                { 
                    $match: { 
                        userId: { $in: studentIds },
                        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                        },
                        totalXP: { $sum: '$delta' },
                        activities: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            // Top performers
            const topPerformers = await User.find({ _id: { $in: studentIds } })
                .select('name avatar xp')
                .sort({ xp: -1 })
                .limit(5);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Batch progress retrieved successfully',
                data: {
                    overallStats,
                    weeklyActivity,
                    topPerformers,
                    totalStudents: studentIds.length
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get batch join link
    async getJoinLink(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Join link retrieved successfully',
                data: {
                    joinLink: batch.joinLink,
                    joinToken: batch.joinToken
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Refresh join link
    async refreshJoinLink(req, res, next) {
        try {
            const { id } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            batch.refreshJoinToken();
            await batch.save();

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Join link refreshed successfully',
                data: {
                    joinLink: batch.joinLink,
                    joinToken: batch.joinToken
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Remove student from batch
    async removeStudent(req, res, next) {
        try {
            const { id, studentId } = req.params;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId });
            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            // Remove student from batch
            batch.students = batch.students.filter(
                student => student.userId.toString() !== studentId
            );
            await batch.save();

            // Remove batch from student
            await User.findByIdAndUpdate(studentId, {
                $pull: { batches: id }
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Student removed from batch successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    // Send invitation emails
    async sendInvitations(req, res, next) {
        try {
            const { id } = req.params;
            const { emails } = req.body;
            const menteeId = req.user.id;

            const batch = await MenteeBatch.findOne({ _id: id, menteeId })
                .populate('menteeId', 'name');

            if (!batch) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Batch not found'
                });
            }

            const invitationPromises = emails.map(email => 
                mailService.sendBatchInvitation(
                    email,
                    batch.menteeId.name,
                    batch.name,
                    batch.joinLink
                )
            );

            await Promise.all(invitationPromises);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Invitations sent successfully',
                data: {
                    invitationsSent: emails.length
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new MenteeController();
