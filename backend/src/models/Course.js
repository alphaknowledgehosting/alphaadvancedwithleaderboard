const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        required: true,
        maxlength: 1000
    },
    shortDescription: {
        type: String,
        maxlength: 200
    },
    coverImage: {
        url: String,
        public_id: String
    },
    category: {
        type: String,
        enum: ['Data Structures', 'Algorithms', 'System Design', 'Web Development', 'Database', 'Other'],
        default: 'Other'
    },
    difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner'
    },
    sections: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section'
    }],
    instructors: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    mentees: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    students: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    isPublic: {
        type: Boolean,
        default: true
    },
    estimatedDuration: {
        type: Number, // in hours
        default: 0
    },
    totalProblems: {
        type: Number,
        default: 0
    },
    tags: [String],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Update totalProblems when sections change
courseSchema.virtual('problemCount', {
    ref: 'Problem',
    localField: 'sections',
    foreignField: 'sectionId',
    count: true
});

module.exports = mongoose.model('Course', courseSchema);
