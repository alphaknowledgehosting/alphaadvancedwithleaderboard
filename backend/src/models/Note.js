const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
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
    title: {
        type: String,
        trim: true,
        maxlength: 100
    },
    content: {
        type: String,
        required: true,
        maxlength: 5000
    },
    tags: [String],
    isPrivate: {
        type: Boolean,
        default: true
    },
    color: {
        type: String,
        enum: ['yellow', 'green', 'blue', 'pink', 'purple', 'orange'],
        default: 'yellow'
    }
}, {
    timestamps: true
});

// Ensure one note per user per problem (if needed)
noteSchema.index({ userId: 1, problemId: 1 }, { unique: true });

module.exports = mongoose.model('Note', noteSchema);
