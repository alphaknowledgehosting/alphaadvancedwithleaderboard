const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        maxlength: 500
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    order: {
        type: Number,
        default: 0
    },
    subsections: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubSection'
    }],
    problems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
    }],
    isVisible: {
        type: Boolean,
        default: true
    },
    estimatedTime: {
        type: Number, // in minutes
        default: 0
    }
}, {
    timestamps: true
});

// Ensure sections are ordered within a course
sectionSchema.index({ courseId: 1, order: 1 });

module.exports = mongoose.model('Section', sectionSchema);
