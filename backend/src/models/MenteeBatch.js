const mongoose = require('mongoose');
const crypto = require('crypto');

const menteeBatchSchema = new mongoose.Schema({
    menteeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        maxlength: 500
    },
    joinToken: {
        type: String,
        unique: true,
        default: function() {
            return crypto.randomBytes(16).toString('hex');
        }
    },
    joinLink: {
        type: String
    },
    students: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        isActive: {
            type: Boolean,
            default: true
        }
    }],
    courses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    }],
    maxStudents: {
        type: Number,
        default: 100
    },
    isActive: {
        type: Boolean,
        default: true
    },
    settings: {
        allowJoin: {
            type: Boolean,
            default: true
        },
        requireApproval: {
            type: Boolean,
            default: false
        },
        sendProgress: {
            type: Boolean,
            default: true
        }
    },
    expiresAt: Date
}, {
    timestamps: true
});

// Generate join link
menteeBatchSchema.methods.generateJoinLink = function() {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    this.joinLink = `${baseUrl}/batch/join/${this.joinToken}`;
    return this.joinLink;
};

// Refresh join token
menteeBatchSchema.methods.refreshJoinToken = function() {
    this.joinToken = crypto.randomBytes(16).toString('hex');
    this.generateJoinLink();
};

module.exports = mongoose.model('MenteeBatch', menteeBatchSchema);
