const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
        required: true
    },
    code: {
        type: String,
        required: true
    },
    language: {
        type: String,
        required: true
    },
    verdict: {
        type: String,
        enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Memory Limit Exceeded', 'Runtime Error', 'Compilation Error', 'Pending'],
        default: 'Pending'
    },
    executionTime: {
        type: Number, // in milliseconds
        default: 0
    },
    memoryUsed: {
        type: Number, // in KB
        default: 0
    },
    testCaseResults: [{
        testCaseId: String,
        status: {
            type: String,
            enum: ['Passed', 'Failed', 'Error']
        },
        executionTime: Number,
        memoryUsed: Number,
        output: String,
        expectedOutput: String
    }],
    usedHints: [{
        hintIndex: Number,
        timestamp: Date
    }],
    xpEarned: {
        type: Number,
        default: 0
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    notes: String
}, {
    timestamps: true
});

// Index for efficient queries
submissionSchema.index({ userId: 1, problemId: 1 });
submissionSchema.index({ problemId: 1, verdict: 1 });
submissionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
