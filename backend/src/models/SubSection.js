const mongoose = require('mongoose');

const subSectionSchema = new mongoose.Schema({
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
    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section',
        required: true
    },
    order: {
        type: Number,
        default: 0
    },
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

// Ensure subsections are ordered within a section
subSectionSchema.index({ sectionId: 1, order: 1 });

module.exports = mongoose.model('SubSection', subSectionSchema);
