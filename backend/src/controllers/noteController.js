const Note = require('../models/Note');
const Problem = require('../models/Problem');
const logger = require('../utils/logger');
const { HTTP_STATUS, SUCCESS_MESSAGES } = require('../utils/constants');

class NoteController {
    // Create or update note for a problem
    async createOrUpdateNote(req, res, next) {
        try {
            const { problemId } = req.params;
            const { content, title, tags, isPrivate = true, color = 'yellow' } = req.body;
            const userId = req.user.id;

            // Verify problem exists
            const problem = await Problem.findById(problemId);
            if (!problem) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Problem not found'
                });
            }

            // Check if note already exists for this user-problem combination
            let note = await Note.findOne({ userId, problemId });
            let isUpdate = false;

            if (note) {
                // Update existing note
                isUpdate = true;
                note.content = content;
                note.title = title;
                note.tags = tags;
                note.isPrivate = isPrivate;
                note.color = color;
                await note.save();

                logger.logActivity(userId, 'note_updated', 'note', { 
                    noteId: note._id, 
                    problemId 
                });
            } else {
                // Create new note
                note = new Note({
                    userId,
                    problemId,
                    content,
                    title,
                    tags,
                    isPrivate,
                    color
                });
                await note.save();

                logger.logActivity(userId, 'note_created', 'note', { 
                    noteId: note._id, 
                    problemId 
                });
            }

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: isUpdate ? 'Note updated successfully' : 'Note created successfully',
                data: { note }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get note for a specific problem - FIXED to not return 404 when note doesn't exist
    async getNoteByProblem(req, res, next) {
        try {
            const { problemId } = req.params;
            const userId = req.user.id;

            const note = await Note.findOne({ userId, problemId })
                .populate('problemId', 'title difficulty');

            // Return success even if note doesn't exist, with note: null
            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: note ? 'Note retrieved successfully' : 'No note found for this problem',
                data: { note: note || null }
            });
        } catch (error) {
            next(error);
        }
    }

    // Get all notes for a user
    async getUserNotes(req, res, next) {
        try {
            const userId = req.user.id;
            const {
                page = 1,
                limit = 10,
                search,
                tags,
                color
            } = req.query;

            const query = { userId };
            
            if (search) {
                query.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { content: { $regex: search, $options: 'i' } }
                ];
            }
            
            if (tags) query.tags = { $in: tags.split(',') };
            if (color) query.color = color;

            const skip = (page - 1) * limit;
            const notes = await Note.find(query)
                .populate('problemId', 'title difficulty')
                .sort({ updatedAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await Note.countDocuments(query);

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Notes retrieved successfully',
                data: {
                    notes,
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

    // Delete note
    async deleteNote(req, res, next) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            const note = await Note.findOne({ _id: id, userId });
            if (!note) {
                return res.status(HTTP_STATUS.NOT_FOUND).json({
                    success: false,
                    message: 'Note not found'
                });
            }

            await Note.findByIdAndDelete(id);

            logger.logActivity(userId, 'note_deleted', 'note', { noteId: id });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: SUCCESS_MESSAGES.DELETED
            });
        } catch (error) {
            next(error);
        }
    }

    // Get notes statistics
    async getNotesStats(req, res, next) {
        try {
            const userId = req.user.id;

            const stats = await Note.aggregate([
                { $match: { userId: userId } },
                {
                    $group: {
                        _id: '$color',
                        count: { $sum: 1 }
                    }
                }
            ]);

            const tagStats = await Note.aggregate([
                { $match: { userId: userId } },
                { $unwind: '$tags' },
                {
                    $group: {
                        _id: '$tags',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]);

            const totalNotes = await Note.countDocuments({ userId });

            res.status(HTTP_STATUS.OK).json({
                success: true,
                message: 'Notes statistics retrieved successfully',
                data: {
                    colorStats: stats,
                    topTags: tagStats,
                    totalNotes
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new NoteController();
