const Announcement = require('../models/Announcement');
const User = require('../models/User');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class AnnouncementController {
    // Create announcement (Admin only)
    async createAnnouncement(req, res, next) {
        try {
            const announcementData = {
                ...req.body,
                createdBy: req.user.id
            };

            const announcement = new Announcement(announcementData);
            await announcement.save();

            logger.logActivity(req.user.id, 'announcement_created', 'announcement', {
                announcementId: announcement._id
            });

            res.status(HTTP_STATUS.CREATED).json({
                success: true,
                message: SUCCESS_MESSAGES.CREATED,
                data: { announcement }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get announcements for current user
    async getAnnouncements(req, res, next) {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const unreadOnly = req.query.unreadOnly === 'true';

    console.log('User ID:', userId);
    console.log('User Role:', userRole);
    console.log('User Batches:', req.user.batches);
    console.log('Unread only:', unreadOnly);

    const now = new Date();

    const roleOrBatchConditions = [
      { targetRoles: { $in: [userRole] } },
      { targetRoles: { $size: 0 } } // everyone
    ];

    if (req.user.batches && req.user.batches.length > 0) {
      roleOrBatchConditions.push({ targetBatches: { $in: req.user.batches } });
    }

    const baseConditions = [
      { isActive: true },
      { $or: roleOrBatchConditions },
      { $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }] }
    ];

    if (unreadOnly) {
      baseConditions.push({ 'readBy.userId': { $ne: userId } });
    }

    const query = { $and: baseConditions };

    const skip = (page - 1) * limit;

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'name')
      .sort({ priority: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Mark fetched announcements as read if unread
    const announcementIds = announcements.map(a => a._id);
    await Announcement.updateMany(
      {
        _id: { $in: announcementIds },
        'readBy.userId': { $ne: userId }
      },
      {
        $push: {
          readBy: {
            userId: userId,
            readAt: new Date()
          }
        }
      }
    );

    const total = await Announcement.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Announcements retrieved successfully',
      data: {
        announcements,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
}



    // Get single announcement
    async getAnnouncement(req, res, next) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const announcement = await Announcement.findById(id)
                .populate('createdBy', 'name avatar')
                .populate('targetBatches', 'name')
                .populate('targetCourses', 'title');

            if (!announcement) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Announcement not found'
                });
            }

            // Mark as read if not already
            const hasRead = announcement.readBy.some(
                read => read.userId.toString() === userId
            );

            if (!hasRead) {
                announcement.readBy.push({
                    userId: userId,
                    readAt: new Date()
                });
                await announcement.save();
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Announcement retrieved successfully',
                data: { announcement }
            });
        } catch (error) {
            next(error);
        }
    }

    // Update announcement (Admin only)
    async updateAnnouncement(req, res, next) {
        try {
            const { id } = req.params;
            const updates = req.body;

            const announcement = await Announcement.findByIdAndUpdate(
                id,
                { $set: updates },
                { new: true, runValidators: true }
            ).populate('createdBy', 'name');

            if (!announcement) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Announcement not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.UPDATED,
                data: { announcement }
            });
        } catch (error) {
            next(error);
        }
    }

    // Delete announcement (Admin only)
    async deleteAnnouncement(req, res, next) {
        try {
            const { id } = req.params;

            const announcement = await Announcement.findByIdAndDelete(id);
            if (!announcement) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Announcement not found'
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED
            });
        } catch (error) {
            next(error);
        }
    }

    // Get all announcements (Admin only)
    async getAllAnnouncements(req, res, next) {
        try {
            const {
                page = 1,
                limit = 10,
                isActive,
                priority,
                type
            } = req.query;

            const query = {};
            if (isActive !== undefined) query.isActive = isActive === 'true';
            if (priority) query.priority = priority;
            if (type) query.type = type;

            const skip = (page - 1) * limit;
            const announcements = await Announcement.find(query)
                .populate('createdBy', 'name email')
                .populate('targetBatches', 'name')
                .populate('targetCourses', 'title')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await Announcement.countDocuments(query);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'All announcements retrieved successfully',
                data: {
                    announcements,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    }
                }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get unread count for user
    async getUnreadCount(req, res, next) {
        try {
            const userId = req.user.id;
            const userRole = req.user.role;

            const count = await Announcement.countDocuments({
                isActive: true,
                'readBy.userId': { $ne: userId },
                $or: [
                    { targetRoles: { $in: [userRole] } },
                    { targetRoles: { $size: 0 } },
                    { targetBatches: { $in: req.user.batches || [] } }
                ],
                $and: [
                    {
                        $or: [
                            { expiresAt: { $exists: false } },
                            { expiresAt: { $gt: new Date() } }
                        ]
                    }
                ]
            });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Unread count retrieved successfully',
                data: { unreadCount: count }
            });
        } catch (error) {
            next(error);
        }
    }

    // Mark announcement as read
    async markAsRead(req, res, next) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const announcement = await Announcement.findById(id);
            if (!announcement) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Announcement not found'
                });
            }

            // Check if already read
            const hasRead = announcement.readBy.some(
                read => read.userId.toString() === userId
            );

            if (!hasRead) {
                announcement.readBy.push({
                    userId: userId,
                    readAt: new Date()
                });
                await announcement.save();
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Announcement marked as read'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AnnouncementController();
