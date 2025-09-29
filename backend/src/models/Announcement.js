const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    message: {
        type: String,
        required: true,
        maxlength: 2000
    },
    type: {
        type: String,
        enum: ['info', 'warning', 'success', 'error'],
        default: 'info'
    },
    targetRoles: [{
        type: String,
        enum: ['Admin', 'Developer', 'Mentee', 'Student']
    }],
    targetBatches: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenteeBatch'
    }],
    targetCourses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    }],
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: Date,
    readBy: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        readAt: {
            type: Date,
            default: Date.now
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for efficient queries
announcementSchema.index({ isActive: 1, createdAt: -1 });
announcementSchema.index({ targetRoles: 1, isActive: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
