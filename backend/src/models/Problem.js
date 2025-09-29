// models/Problem.js
const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
    input: {
        type: String,
        required: true
    },
    expectedOutput: {
        type: String,
        required: true
    },
    isHidden: {
        type: Boolean,
        default: false
    }
});

// UPDATED: LeetCode-style template schema
const codeTemplateSchema = new mongoose.Schema({
    language: {
        type: String,
        required: true,
        enum: ['javascript', 'python', 'java', 'cpp', 'c']
    },
    functionName: {
        type: String,
        required: true,
        default: 'solution'
    },
    // EDITABLE BY STUDENTS: The function signature and implementation area
    starterCode: {
        type: String,
        required: true,
        // Example for C++: "    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n        return {};\n    }"
    },
    // VISIBLE BUT READ-ONLY: Driver code that students can see but cannot edit
    driverCode: {
        type: String,
        required: true,
        // Example for C++: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    {USER_CODE}\n};\n\nint main() {\n    Solution sol;\n    // Input handling and function calls\n    return 0;\n}"
        // {USER_CODE} placeholder will be replaced with student's starterCode
    },
    // ADMIN ONLY: Complete working solution (hidden from students)
    solutionCode: {
        type: String,
        required: true
    }
});

const problemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    statement: {
        type: String,
        required: true
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        required: true
    },
    tags: [String],
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section'
    },
    subsectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubSection'
    },
    hints: [{
        content: String,
        xpCost: {
            type: Number,
            default: 10
        }
    }],
    testCases: [testCaseSchema],
    constraints: String,
    examples: [{
        input: String,
        output: String,
        explanation: String
    }],
    // UPDATED: LeetCode-style code templates
    codeTemplates: [codeTemplateSchema],
    xpReward: {
        type: Number,
        default: function() {
            const rewards = { 'Easy': 50, 'Medium': 100, 'Hard': 200 };
            return rewards[this.difficulty] || 50;
        }
    },
    timeLimit: {
        type: Number,
        default: 2
    },
    memoryLimit: {
        type: Number,
        default: 256
    },
    allowedLanguages: [{
        type: String,
        enum: ['javascript', 'python', 'java', 'cpp', 'c'],
        default: ['javascript', 'python', 'java', 'cpp', 'c']
    }],
    editorials: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Editorial'
    }],
    submissions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Submission'
    }],
    successRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isVisible: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes for better performance
problemSchema.index({ difficulty: 1, tags: 1 });
problemSchema.index({ courseId: 1 });
problemSchema.index({ sectionId: 1 });
problemSchema.index({ subsectionId: 1 });
problemSchema.index({ courseId: 1, sectionId: 1, subsectionId: 1 });

// UPDATED: Virtual method for combining user code with driver template
problemSchema.methods.getCombinedCode = function(userStarterCode, language) {
    const template = this.codeTemplates.find(t => t.language === language);
    if (!template) {
        throw new Error(`No template found for language: ${language}`);
    }
    
    // Replace {USER_CODE} placeholder with user's starter code
    return template.driverCode.replace('{USER_CODE}', userStarterCode);
};

// UPDATED: Instance method to get student-safe templates
problemSchema.methods.getStudentTemplates = function() {
    return this.codeTemplates.map(template => ({
        language: template.language,
        functionName: template.functionName,
        starterCode: template.starterCode, // EDITABLE
        driverCode: template.driverCode,   // READ-ONLY
        // solutionCode is intentionally excluded (admin only)
        isLeetCodeStyle: true,
        canEditStarterCode: true,
        canEditDriverCode: false
    }));
};

module.exports = mongoose.model('Problem', problemSchema);
