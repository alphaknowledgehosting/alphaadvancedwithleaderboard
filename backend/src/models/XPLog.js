const mongoose = require('mongoose');

const xpLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true  // Add index for performance
    },
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
        required: false,  // Not all XP logs have problemId (achievements, bonuses)
        index: true       // Add index for streak calculations
    },
    delta: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['problem_solved', 'hint_used', 'bonus', 'penalty', 'achievement', 'test'], // Added 'test'
        required: true,
        index: true  // Add index for type-based queries
    },
    // ENHANCED: More flexible metadata structure for different log types
    metadata: {
        type: mongoose.Schema.Types.Mixed,  // Allow any structure
        default: {},
        // Common fields that can be stored in metadata:
        // problemId: ObjectId (backup location)
        // difficulty: String
        // hintIndex: Number
        // achievementId: String
        // bonusType: String
        // baseXP: Number
        // hintPenalty: Number
        // hintsUsed: Number
        // streakDays: Number
    }
}, {
    timestamps: true
});

// ENHANCED: Compound indexes for efficient streak calculations
xpLogSchema.index({ userId: 1, createdAt: -1 });
xpLogSchema.index({ userId: 1, type: 1 });
xpLogSchema.index({ userId: 1, type: 1, createdAt: -1 }); // For streak queries
xpLogSchema.index({ type: 1, createdAt: -1 });           // For global stats
xpLogSchema.index({ userId: 1, problemId: 1 });         // For problem-specific queries

// VIRTUAL: Helper to get problemId from either direct field or metadata
xpLogSchema.virtual('effectiveProblemId').get(function() {
    return this.problemId || this.metadata?.problemId;
});

// STATIC METHOD: Get problem solving days for streak calculation
xpLogSchema.statics.getProblemSolvingDays = function(userId, startDate) {
    return this.aggregate([
        {
            $match: {
                userId: mongoose.Types.ObjectId(userId),
                type: 'problem_solved',
                delta: { $gt: 0 },
                createdAt: { $gte: startDate },
                $or: [
                    { problemId: { $exists: true, $ne: null } },
                    { 'metadata.problemId': { $exists: true, $ne: null } }
                ]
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
                problemsSolved: { $sum: 1 },
                totalXP: { $sum: '$delta' },
                logs: { $push: { delta: '$delta', createdAt: '$createdAt', problemId: '$problemId' } }
            }
        },
        { $sort: { _id: 1 } }
    ]);
};

// INSTANCE METHOD: Check if this log contributes to streak
xpLogSchema.methods.isStreakContributor = function() {
    return this.type === 'problem_solved' && 
           this.delta > 0 && 
           (this.problemId || this.metadata?.problemId);
};

// PRE-SAVE MIDDLEWARE: Ensure data consistency
xpLogSchema.pre('save', function(next) {
    // Ensure problemId is consistent between direct field and metadata
    if (this.type === 'problem_solved') {
        if (this.problemId && !this.metadata.problemId) {
            this.metadata.problemId = this.problemId;
        } else if (!this.problemId && this.metadata.problemId) {
            this.problemId = this.metadata.problemId;
        }
    }
    
    // Add timestamp to metadata for debugging
    this.metadata.logCreatedAt = new Date();
    
    next();
});

module.exports = mongoose.model('XPLog', xpLogSchema);
