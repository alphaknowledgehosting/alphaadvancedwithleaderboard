const mongoose = require('mongoose');

const editorialSchema = new mongoose.Schema({
    problemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true
    },
    githubFilePath: {
        type: String,
        default: null // path of the markdown file in GitHub repo
    },
    githubLink: {
        type: String,
        validate: {
            validator: function(v) {
                return !v || /^https:\/\/github\.com\/.+/.test(v);
            },
            message: 'Invalid GitHub URL format'
        }
    },
    youtubeLinks: [{
        title: String,
        url: {
            type: String,
            validate: {
                validator: function(v) {
                    return /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/.test(v);
                },
                message: 'Invalid YouTube URL format'
            }
        }
    }],
    approach: {
        type: String,
        required: true,
        trim: true,
        // Removed enum constraint to allow custom approaches
        // Will validate on the frontend and controller level
        default: 'Other'
    },
    timeComplexity: String,
    spaceComplexity: String,
    codeSnippets: [{
        language: {
            type: String,
            required: true
        },
        code: {
            type: String,
            required: true
        }
    }],
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    isVisible: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Add index for better query performance
editorialSchema.index({ problemId: 1, isVisible: 1 });
editorialSchema.index({ author: 1 });

// Pre-save middleware to validate and sanitize approach
editorialSchema.pre('save', function(next) {
    // List of predefined approaches for validation
    const predefinedApproaches = [
        'Brute Force',
        'Optimized',
        'Mathematical',
        'Dynamic Programming',
        'Greedy',
        'Divide and Conquer',
        'Two Pointers',
        'Sliding Window',
        'Binary Search',
        'DFS/BFS',
        'Backtracking',
        'Graph Algorithms',
        'String Algorithms',
        'Sorting',
        'Hashing',
        'Other'
    ];

    // Trim and validate approach
    if (this.approach) {
        this.approach = this.approach.trim();
        
        // If it's not a predefined approach, it's considered a custom approach
        if (!predefinedApproaches.includes(this.approach)) {
            // Validate custom approach (must not be empty and have reasonable length)
            if (this.approach.length === 0) {
                return next(new Error('Approach cannot be empty'));
            }
            if (this.approach.length > 100) {
                return next(new Error('Custom approach must be 100 characters or less'));
            }
        }
    }
    
    next();
});

module.exports = mongoose.model('Editorial', editorialSchema);
