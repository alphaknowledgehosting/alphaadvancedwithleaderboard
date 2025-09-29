const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: false, // Not required for Google OAuth users
        minlength: 6
    },
    role: {
        type: String,
        enum: ['Admin', 'Developer', 'Mentee', 'Student'],
        default: 'Student'
    },
    avatar: {
        url: String,
        public_id: String,
        isDefault: { 
            type: Boolean, 
            default: true 
        }
    },
    // Google OAuth fields
    googleId: {
        type: String,
        sparse: true, // Allows multiple null values
        unique: true
    },
    authProvider: {
        type: String,
        enum: ['local', 'google'],
        default: 'local'
    },
    xp: {
        type: Number,
        default: 0
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        code: String,
        expiresAt: Date
    },
    batches: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenteeBatch'
    }],
    profile: {
        bio: String,
        college: String,
        year: Number,
        skills: [String],
        github: String,
        linkedin: String
    },
    lastActive: {
        type: Date,
        default: Date.now
    },
    preferences: {
        theme: {
            type: String,
            enum: ['light', 'dark'],
            default: 'light'
        },
        notifications: {
            type: Boolean,
            default: true
        }
    },
    problemsSolved: {
        type: Number,
        default: 0
    },
    solvedProblems: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Problem'
    }],
    currentStreak: {
        type: Number,
        default: 0
    },
    totalSubmissions: {
        type: Number,
        default: 0
    },
    accuracy: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Hash password before saving (only for local auth)
userSchema.pre('save', async function(next) {
    // Only hash password if it's modified and user is using local auth
    if (!this.isModified('password') || this.authProvider === 'google') {
        return next();
    }
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method (only for local auth)
userSchema.methods.comparePassword = async function(candidatePassword) {
    if (this.authProvider === 'google') {
        throw new Error('Password comparison not available for Google OAuth users');
    }
    return bcrypt.compare(candidatePassword, this.password);
};

// Generate OTP
userSchema.methods.generateOTP = function() {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otp = {
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    };
    return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(candidateOTP) {
    return this.otp && 
           this.otp.code === candidateOTP && 
           this.otp.expiresAt > new Date();
};

// Generate default avatar URL with initials
userSchema.methods.generateDefaultAvatar = function() {
    const initials = this.name
        .split(' ')
        .map(part => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('');
    
    // Using UI Avatars service for default avatars
    const backgroundColor = this.generateColorFromName();
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.name)}&size=128&background=${backgroundColor}&color=fff&bold=true&rounded=true`;
    
    return {
        url: avatarUrl,
        public_id: null,
        isDefault: true
    };
};

// Generate consistent color from name
userSchema.methods.generateColorFromName = function() {
    const colors = [
        '3498db', '9b59b6', 'e74c3c', 'f39c12', 
        '2ecc71', '1abc9c', '34495e', 'e67e22',
        '8e44ad', 'c0392b', 'd35400', '27ae60',
        '16a085', '2c3e50', '7f8c8d'
    ];
    
    let hash = 0;
    for (let i = 0; i < this.name.length; i++) {
        hash = this.name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
};

module.exports = mongoose.model('User', userSchema);
