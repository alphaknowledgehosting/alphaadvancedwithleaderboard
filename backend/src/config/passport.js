const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

module.exports = function(app) {
    // Initialize passport
    app.use(passport.initialize());
    app.use(passport.session());

    // Google OAuth Strategy
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
        scope: ['profile', 'email']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            console.log('🔍 Google OAuth Profile:', {
                id: profile.id,
                email: profile.emails?.[0]?.value,
                name: profile.displayName,
                picture: profile.photos?.[0]?.value
            });

            const email = profile.emails?.[0]?.value;
            
            if (!email) {
                return done(new Error('No email found in Google profile'), null);
            }

            // Check if user already exists with this email
            let user = await User.findOne({ email: email });

            if (user) {
                // If user exists but doesn't have Google ID, link the accounts
                if (!user.googleId) {
                    user.googleId = profile.id;
                    user.authProvider = 'google';
                    user.isVerified = true; // Auto-verify Google users
                    
                    // Update avatar if user has default avatar or no avatar
                    if (!user.avatar?.url || user.avatar?.isDefault) {
                        if (profile.photos?.[0]?.value) {
                            user.avatar = {
                                url: profile.photos[0].value,
                                public_id: null,
                                isDefault: false
                            };
                        } else {
                            user.avatar = user.generateDefaultAvatar();
                        }
                    }
                    
                    await user.save();
                    console.log('✅ Linked existing user account with Google');
                }
                
                return done(null, user);
            }

            // Create new user for Google OAuth
            const newUserData = {
                name: profile.displayName,
                email: email,
                googleId: profile.id,
                authProvider: 'google',
                isVerified: true, // Auto-verify Google users
                role: 'Student',
                lastActive: new Date()
            };

            const newUser = new User(newUserData);

            // Set avatar - prioritize Google profile picture, fallback to initials
            if (profile.photos?.[0]?.value) {
                newUser.avatar = {
                    url: profile.photos[0].value,
                    public_id: null,
                    isDefault: false
                };
            } else {
                newUser.avatar = newUser.generateDefaultAvatar();
            }

            await newUser.save();
            
            console.log('✅ Created new Google OAuth user:', {
                id: newUser._id,
                email: newUser.email,
                name: newUser.name,
                avatarUrl: newUser.avatar?.url
            });

            return done(null, newUser);

        } catch (error) {
            console.error('❌ Google OAuth error:', error);
            return done(error, null);
        }
    }));

    // Serialize user for session
    passport.serializeUser((user, done) => {
        done(null, user._id);
    });

    // Deserialize user from session
    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id).select('-password -otp');
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });
};
