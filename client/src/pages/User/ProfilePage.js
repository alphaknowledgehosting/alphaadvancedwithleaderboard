import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import userApi from '../../api/userApi';
import xpApi from '../../api/xpApi';
import {
  FaUser,
  FaExclamationTriangle ,
  FaArrowRight ,
  FaLock,
  FaCog,
  FaChartBar,
  FaCamera,
  FaGithub,
  FaLinkedin,
  FaGraduationCap,
  FaCalendarAlt,
  FaStar,
  FaTrophy,
  FaFire,
  FaCode,
  FaLightbulb,
  FaUpload,
  FaEye,
  FaEyeSlash,
  FaSave,
  FaSync ,
  FaTimes,
  FaPlus,
  FaMapMarkerAlt,
  FaEnvelope,
  FaBirthdayCake,
  FaAward,
  FaGamepad
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiTrendingUp,
  HiAcademicCap,
  HiUser,
  HiMail,
  HiKey,
  HiCog,
  HiChartBar,
  HiBadgeCheck,
  HiColorSwatch,
  HiPhotograph,
  HiEmojiHappy,
  HiClock,
  HiFire,
  HiCheckCircle,
} from 'react-icons/hi';
import {
  MdEdit,
  MdSecurity,
  MdSettings,
  MdAnalytics,
  MdPhotoCamera,
  MdSchool,
  MdBusiness,
  MdLocationOn,
  MdVerified,
  MdTrendingUp,
  MdShowChart
} from 'react-icons/md';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { showSuccess, showError } = useNotification();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    profile: {
      bio: user?.profile?.bio || '',
      college: user?.profile?.college || '',
      year: user?.profile?.year || '',
      skills: user?.profile?.skills || [],
      github: user?.profile?.github || '',
      linkedin: user?.profile?.linkedin || ''
    }
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Preferences state
  // const [preferences, setPreferences] = useState({
  //   theme: user?.preferences?.theme || 'light',
  //   notifications: user?.preferences?.notifications || true
  // });

  // Stats state
  const [stats, setStats] = useState(null);
  const [xpBreakdown, setXpBreakdown] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    if (activeTab === 'stats') {
      fetchComprehensiveStats();
    }
  }, [activeTab]);

  const fetchComprehensiveStats = async () => {
    setStatsLoading(true);
    try {
      console.log('📊 Fetching comprehensive profile statistics...');

      const [statsResponse, xpStatsResponse, historyResponse] = await Promise.all([
        userApi.getStats().catch(err => ({ success: false, error: err })),
        xpApi.getXPStats().catch(err => ({ success: false, error: err })),
        xpApi.getXPHistory({ limit: 10 }).catch(err => ({ success: false, error: err }))
      ]);

      console.log('📊 API Responses:', {
        userStats: statsResponse.success,
        xpStats: xpStatsResponse.success,
        history: historyResponse.success
      });

      let combinedStats = {};

      if (statsResponse.success) {
        combinedStats = { ...statsResponse.data.stats };
      }

      if (xpStatsResponse.success) {
        combinedStats = {
          ...combinedStats,
          ...xpStatsResponse.data,
          totalXP: xpStatsResponse.data.totalXP || combinedStats.totalXP || 0,
          currentXP: xpStatsResponse.data.currentXP || combinedStats.currentXP || 0,
          problemsSolved: xpStatsResponse.data.problemsSolved || combinedStats.problemsSolved || 0,
          currentStreak: xpStatsResponse.data.currentStreak || combinedStats.currentStreak || 0,
          longestStreak: xpStatsResponse.data.longestStreak || combinedStats.longestStreak || 0,
          totalDaysWithActivity: xpStatsResponse.data.totalDaysWithActivity || 0,
          totalDaysWithProblems: xpStatsResponse.data.totalDaysWithProblems || 0,
          hintsUsed: xpStatsResponse.data.hintsUsed || 0,
          achievements: xpStatsResponse.data.achievements || 0,
          spentXP: xpStatsResponse.data.spentXP || 0
        };

        if (xpStatsResponse.data.breakdown) {
          setXpBreakdown(xpStatsResponse.data.breakdown);
        }
      }

      if (historyResponse.success && historyResponse.data.xpLogs) {
        setRecentActivity(historyResponse.data.xpLogs);
      }

      setStats(combinedStats);
      console.log('✅ Comprehensive stats loaded:', combinedStats);

    } catch (error) {
      console.error('❌ Failed to fetch comprehensive stats:', error);
      showError('Failed to load statistics');
    } finally {
      setStatsLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await userApi.updateProfile(profileData);
      if (response.success) {
        updateUser(response.data.user);
        showSuccess('Profile updated successfully!');
      }
    } catch (error) {
      showError(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showError('File size must be less than 5MB');
      return;
    }

    setAvatarUploading(true);

    try {
      const response = await userApi.uploadAvatar(file);
      if (response.success) {
        updateUser({ ...user, avatar: response.data.avatar });
        showSuccess('Avatar updated successfully!');
      }
    } catch (error) {
      showError(error.message || 'Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showError('New password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await userApi.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      
      if (response.success) {
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        showSuccess('Password updated successfully!');
      }
    } catch (error) {
      showError(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  // const handlePreferencesSubmit = async (e) => {
  //   e.preventDefault();
  //   setLoading(true);

  //   try {
  //     const response = await userApi.updatePreferences(preferences);
  //     if (response.success) {
  //       updateUser({ ...user, preferences: response.data.preferences });
  //       showSuccess('Preferences updated successfully!');
  //     }
  //   } catch (error) {
  //     showError(error.message || 'Failed to update preferences');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSkillAdd = (skill) => {
    if (skill && !profileData.profile.skills.includes(skill)) {
      setProfileData({
        ...profileData,
        profile: {
          ...profileData.profile,
          skills: [...profileData.profile.skills, skill]
        }
      });
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    setProfileData({
      ...profileData,
      profile: {
        ...profileData.profile,
        skills: profileData.profile.skills.filter(skill => skill !== skillToRemove)
      }
    });
  };

  // Helper functions for calculations
  const calculateLevel = (xp) => Math.floor(xp / 100) + 1;
  const calculateXPToNextLevel = (xp) => {
    const currentLevel = calculateLevel(xp);
    const xpForNextLevel = currentLevel * 100;
    return xpForNextLevel - xp;
  };
  const calculateLevelProgress = (xp) => {
    const currentLevelXP = (calculateLevel(xp) - 1) * 100;
    const xpInCurrentLevel = xp - currentLevelXP;
    return Math.max(0, Math.min(100, (xpInCurrentLevel / 100) * 100));
  };

  const renderProfileTab = () => (
    <div className="space-y-8">
      <form onSubmit={handleProfileSubmit} className="space-y-6">
        {/* Enhanced Avatar Section */}
        <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-violet-200 dark:border-violet-800">
          <div className="flex items-center space-x-6">
            <div className="relative group">
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-violet-200 dark:border-violet-700 shadow-xl">
                <img
                  src={user?.avatar?.url || '/default-avatar.png'}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
                {avatarUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl text-white shadow-lg">
                <MdPhotoCamera />
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                Profile Picture
              </h3>
              <p className="text-sm text-violet-700 dark:text-violet-300">
                JPG, PNG or GIF. Maximum size 5MB.
              </p>
              <label className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                <FaUpload />
                <span>{avatarUploading ? 'Uploading...' : 'Change Avatar'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  disabled={avatarUploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Enhanced Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <HiUser />
              <span>Full Name</span>
            </label>
            <div className="relative">
              <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="Enter your full name"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                maxLength={50}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <HiMail />
              <span>Email Address</span>
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-500 dark:text-gray-400"
                value={user?.email}
                disabled
              />
              <MdVerified className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500" />
            </div>
          </div>
        </div>

        {/* Enhanced Bio */}
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
            <HiEmojiHappy />
            <span>Bio</span>
          </label>
          <textarea
            className="w-full p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 resize-none"
            rows={4}
            placeholder="Tell us about yourself, your interests, and goals..."
            value={profileData.profile.bio}
            onChange={(e) => setProfileData({
              ...profileData,
              profile: { ...profileData.profile, bio: e.target.value }
            })}
          />
        </div>

        {/* Enhanced Academic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <MdSchool />
              <span>College/University</span>
            </label>
            <div className="relative">
              <FaGraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="Your college or university"
                value={profileData.profile.college}
                onChange={(e) => setProfileData({
                  ...profileData,
                  profile: { ...profileData.profile, college: e.target.value }
                })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <FaCalendarAlt />
              <span>Academic Year</span>
            </label>
            <div className="relative">
              <FaBirthdayCake className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                value={profileData.profile.year}
                onChange={(e) => setProfileData({
                  ...profileData,
                  profile: { ...profileData.profile, year: parseInt(e.target.value) || '' }
                })}
              >
                <option value="">Select Academic Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">Graduate/Postgraduate</option>
              </select>
            </div>
          </div>
        </div>

        {/* Enhanced Skills */}
        <div className="space-y-4">
          <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
            <FaCode />
            <span>Technical Skills</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {profileData.profile.skills.map((skill, index) => (
              <span
                key={index}
                className="group inline-flex items-center space-x-2 bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/50 dark:to-purple-900/50 text-violet-800 dark:text-violet-200 px-3 py-2 rounded-full text-sm font-medium border border-violet-200 dark:border-violet-700 hover:shadow-md transition-all duration-200"
              >
                <span>#{skill}</span>
                <button
                  type="button"
                  onClick={() => handleSkillRemove(skill)}
                  className="text-violet-600 hover:text-red-600 dark:text-violet-400 dark:hover:text-red-400 transition-colors"
                >
                  <FaTimes className="text-xs" />
                </button>
              </span>
            ))}
          </div>
          <div className="relative">
            <FaPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
              placeholder="Add a skill and press Enter (e.g., React, Python, JavaScript)"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSkillAdd(e.target.value.trim());
                  e.target.value = '';
                }
              }}
            />
          </div>
        </div>

        {/* Enhanced Social Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <FaGithub />
              <span>GitHub Profile</span>
            </label>
            <div className="relative">
              <FaGithub className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="url"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="https://github.com/username"
                value={profileData.profile.github}
                onChange={(e) => setProfileData({
                  ...profileData,
                  profile: { ...profileData.profile, github: e.target.value }
                })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
              <FaLinkedin />
              <span>LinkedIn Profile</span>
            </label>
            <div className="relative">
              <FaLinkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="url"
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                placeholder="https://linkedin.com/in/username"
                value={profileData.profile.linkedin}
                onChange={(e) => setProfileData({
                  ...profileData,
                  profile: { ...profileData.profile, linkedin: e.target.value }
                })}
              />
            </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Updating...</span>
              </>
            ) : (
              <>
                <FaSave />
                <span>Update Profile</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );

  const renderPasswordTab = () => (
  <div className="w-full flex justify-center px-4">
    <div className="w-full max-w-md space-y-6">
      
      {/* Security settings box */}
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-violet-200 dark:border-violet-800 shadow-md">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
            <MdSecurity className="text-xl text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-violet-900 dark:text-violet-100">Security Settings</h3>
            <p className="text-sm text-violet-700 dark:text-violet-300">Keep your account secure with a strong password</p>
          </div>
        </div>
      </div>

      {/* Password form */}
      <form onSubmit={handlePasswordSubmit} className="space-y-6">
        
        {/* Current Password */}
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
            <HiKey />
            <span>Current Password</span>
          </label>
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type={showPasswords.current ? 'text' : 'password'}
              className="w-full pl-10 pr-12 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
              placeholder="Enter your current password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
            <HiKey />
            <span>New Password</span>
          </label>
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type={showPasswords.new ? 'text' : 'password'}
              className="w-full pl-10 pr-12 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
              placeholder="Enter your new password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              minLength={6}
              required
            />
            <button
              type="button"
              onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Password must be at least 6 characters long</p>
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
            <HiCheckCircle />
            <span>Confirm New Password</span>
          </label>
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type={showPasswords.confirm ? 'text' : 'password'}
              className={`w-full pl-10 pr-12 py-3 bg-gray-50 dark:bg-gray-700 border rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 ${
                passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-gray-200 dark:border-gray-600'
              }`}
              placeholder="Confirm your new password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              required
            />
            <button
              type="button"
              onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
            <p className="text-xs text-red-500 flex items-center space-x-1">
              <FaExclamationTriangle />
              <span>Passwords do not match</span>
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Updating...</span>
            </>
          ) : (
            <>
              <FaSave />
              <span>Change Password</span>
            </>
          )}
        </button>
      </form>
    </div>
  </div>
);


  // const renderPreferencesTab = () => (
  //   <div className="max-w-md space-y-6">
  //     <div className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-violet-200 dark:border-violet-800">
  //       <div className="flex items-center space-x-3 mb-4">
  //         <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
  //           <MdSettings className="text-xl text-white" />
  //         </div>
  //         <div>
  //           <h3 className="text-lg font-bold text-violet-900 dark:text-violet-100">Preferences</h3>
  //           <p className="text-sm text-violet-700 dark:text-violet-300">Customize your experience</p>
  //         </div>
  //       </div>
  //     </div>

  //     <form onSubmit={handlePreferencesSubmit} className="space-y-6">
  //       <div className="space-y-4">
  //         <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
  //           <HiColorSwatch />
  //           <span>Theme Preference</span>
  //         </label>
  //         <div className="space-y-3">
  //           <label className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
  //             <input
  //               type="radio"
  //               name="theme"
  //               value="light"
  //               checked={preferences.theme === 'light'}
  //               onChange={(e) => setPreferences({
  //                 ...preferences,
  //                 theme: e.target.value
  //               })}
  //               className="text-violet-600 focus:ring-violet-500"
  //             />
  //             <div className="flex items-center space-x-3">
  //               <div className="w-6 h-6 bg-white border-2 border-gray-300 rounded-full"></div>
  //               <span className="font-medium">Light Mode</span>
  //             </div>
  //           </label>
  //           <label className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
  //             <input
  //               type="radio"
  //               name="theme"
  //               value="dark"
  //               checked={preferences.theme === 'dark'}
  //               onChange={(e) => setPreferences({
  //                 ...preferences,
  //                 theme: e.target.value
  //               })}
  //               className="text-violet-600 focus:ring-violet-500"
  //             />
  //             <div className="flex items-center space-x-3">
  //               <div className="w-6 h-6 bg-gray-800 border-2 border-gray-600 rounded-full"></div>
  //               <span className="font-medium">Dark Mode</span>
  //             </div>
  //           </label>
  //         </div>
  //       </div>

  //       <div className="space-y-4">
  //         <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
  //           <div className="flex items-center space-x-3">
  //             <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
  //               <HiSparkles className="text-white" />
  //             </div>
  //             <div>
  //               <span className="font-semibold text-gray-900 dark:text-white">Enable Notifications</span>
  //               <p className="text-sm text-gray-600 dark:text-gray-400">Get notified about achievements and updates</p>
  //             </div>
  //           </div>
  //           <div className="relative">
  //             <input
  //               type="checkbox"
  //               checked={preferences.notifications}
  //               onChange={(e) => setPreferences({
  //                 ...preferences,
  //                 notifications: e.target.checked
  //               })}
  //               className="sr-only"
  //             />
  //             <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
  //               preferences.notifications ? 'bg-violet-600' : 'bg-gray-300 dark:bg-gray-600'
  //             }`}>
  //               <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 transform translate-y-1 ${
  //                 preferences.notifications ? 'translate-x-7' : 'translate-x-1'
  //               }`}></div>
  //             </div>
  //           </div>
  //         </label>
  //       </div>

  //       <button
  //         type="submit"
  //         disabled={loading}
  //         className="w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
  //       >
  //         {loading ? (
  //           <>
  //             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
  //             <span>Updating...</span>
  //           </>
  //         ) : (
  //           <>
  //             <FaSave />
  //             <span>Update Preferences</span>
  //           </>
  //         )}
  //       </button>
  //     </form>
  //   </div>
  // );

  const renderStatsTab = () => {
    if (statsLoading) {
      return (
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl"></div>
              ))}
            </div>
            <div className="h-40 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl mb-6"></div>
            <div className="h-64 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl"></div>
          </div>
        </div>
      );
    }

    if (!stats) {
      return (
        <div className="text-center py-12">
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-3xl p-12 border border-violet-200 dark:border-violet-800">
            <div className="relative inline-block mb-6">
              <MdAnalytics className="text-8xl text-violet-300 dark:text-violet-600" />
              <HiSparkles className="absolute -top-2 -right-2 text-3xl text-violet-500 animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold text-violet-900 dark:text-violet-100 mb-3">
              No statistics available
            </h3>
            <p className="text-violet-700 dark:text-violet-300 mb-8 max-w-md mx-auto">
              Start solving problems to see your comprehensive statistics and progress tracking!
            </p>
            <button
              onClick={fetchComprehensiveStats}
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-bold shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
            >
              <FaSync  />
              <span>Refresh Stats</span>
            </button>
          </div>
        </div>
      );
    }

    const currentXP = stats.currentXP || 0;
    const level = calculateLevel(currentXP);
    const xpToNext = calculateXPToNextLevel(currentXP);
    const levelProgress = calculateLevelProgress(currentXP);

    return (
      <div className="space-y-8">
        {/* Enhanced Level & XP Overview */}
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-3xl p-8 text-white shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl animate-float"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-lg animate-float-delayed"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                    <HiLightningBolt className="text-3xl text-yellow-300" />
                  </div>
                  <h2 className="text-3xl font-bold">Level {level}</h2>
                </div>
                <p className="text-blue-100 flex items-center space-x-2">
                  <FaStar className="text-yellow-300" />
                  <span>{currentXP.toLocaleString()} XP • {xpToNext} XP to next level</span>
                </p>
                {stats.spentXP > 0 && (
                  <p className="text-blue-200 text-sm mt-2">
                    Total earned: {stats.totalXP?.toLocaleString() || 0} XP 
                    (Spent: {stats.spentXP.toLocaleString()} XP on hints)
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="p-6 bg-white/10 rounded-3xl backdrop-blur-sm border border-white/20">
                  <div className="text-4xl font-bold mb-2">{currentXP.toLocaleString()}</div>
                  <div className="text-blue-100">Current XP</div>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <div className="flex justify-between text-sm text-blue-100 mb-2">
                <span>Level {level}</span>
                <span className="font-bold">{levelProgress.toFixed(1)}%</span>
                <span>Level {level + 1}</span>
              </div>
              <div className="relative bg-white/20 rounded-full h-4 overflow-hidden backdrop-blur-sm">
                <div
                  className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${levelProgress}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 animate-shimmer"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaCode className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Problems Solved</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.problemsSolved || 0}</div>
                  <HiTrendingUp className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
              <div className="text-xs text-green-700 dark:text-green-300 font-semibold">Lifetime Achievement</div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-orange-500 to-red-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <HiClock className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Active Days</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.totalDaysWithActivity || 0}</div>
                  <FaCalendarAlt className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
              <div className="text-xs text-orange-700 dark:text-orange-300 font-semibold">Consistency Tracker</div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-purple-500 to-indigo-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <HiFire className="text-3xl mb-2 opacity-80 animate-pulse" />
                  <div className="text-xs font-medium opacity-90">Current Streak</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.currentStreak || 0}</div>
                  <FaFire className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
              <div className="text-xs text-purple-700 dark:text-purple-300 font-semibold">Keep It Going!</div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaTrophy className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Longest Streak</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.longestStreak || 0}</div>
                  <FaAward className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
              <div className="text-xs text-blue-700 dark:text-blue-300 font-semibold">Personal Best</div>
            </div>
          </div>
        </div>

        {/* Enhanced XP Breakdown */}
        {xpBreakdown && xpBreakdown.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                  <MdShowChart className="text-xl text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                  XP Breakdown
                </h3>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {xpBreakdown.map((item, index) => {
                  const isPositive = item.totalXP > 0;
                  const percentage = Math.abs(item.totalXP) / Math.max(stats.totalXP, 1) * 100;
                  
                  return (
                    <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-violet-50 dark:from-gray-700 dark:to-violet-900/20 rounded-xl hover:shadow-md transition-all duration-200">
                      <div className="flex items-center space-x-4">
                        <div className={`w-4 h-4 rounded-full ${
                          item._id === 'problem_solved' ? 'bg-green-500' :
                          item._id === 'achievement' ? 'bg-purple-500' :
                          item._id === 'hint_used' ? 'bg-red-500' :
                          'bg-blue-500'
                        }`}></div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white capitalize flex items-center space-x-2">
                            <span>{item._id.replace('_', ' ')}</span>
                            {item._id === 'problem_solved' && <FaCode className="text-green-500" />}
                            {item._id === 'achievement' && <FaTrophy className="text-purple-500" />}
                            {item._id === 'hint_used' && <FaLightbulb className="text-red-500" />}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {item.count} {item.count === 1 ? 'activity' : 'activities'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${
                          isPositive ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {isPositive ? '+' : ''}{item.totalXP.toLocaleString()} XP
                        </div>
                        <div className="text-sm text-gray-500">
                          {percentage.toFixed(1)}% of total
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Recent Activity */}
        {recentActivity && recentActivity.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                  <FaGamepad className="text-xl text-white" />
                </div>
                <h3 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                  Recent Activity
                </h3>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {recentActivity.slice(0, 5).map((activity, index) => (
                  <div key={activity._id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-violet-50 dark:from-gray-700 dark:to-violet-900/20 rounded-xl hover:shadow-md transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                        {activity.type === 'problem_solved' && <HiCheckCircle className="text-green-500 text-xl" />}
                        {activity.type === 'hint_used' && <FaLightbulb className="text-yellow-500 text-xl" />}
                        {activity.type === 'achievement' && <FaTrophy className="text-purple-500 text-xl" />}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {activity.description}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-1">
                          <HiClock />
                          <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 ${
                      activity.type === 'problem_solved' ? 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' :
                      activity.type === 'hint_used' ? 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800' :
                      activity.type === 'achievement' ? 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800' :
                      'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                    }`}>
                      <span>{activity.delta > 0 ? '+' : ''}{activity.delta}</span>
                      <span className="text-xs">XP</span>
                    </div>
                  </div>
                ))}
              </div>
              
              {recentActivity.length > 5 && (
                <div className="text-center mt-6">
                  <a href="/progress" className="inline-flex items-center space-x-2 text-violet-600 hover:text-violet-800 dark:text-violet-400 dark:hover:text-violet-200 text-sm font-medium transition-colors">
                    <span>View all activity</span>
                    <FaArrowRight />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Refresh Stats Button */}
        <div className="text-center">
          <button
            onClick={fetchComprehensiveStats}
            disabled={statsLoading}
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            {statsLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Loading...</span>
              </>
            ) : (
              <>
                <FaSync  />
                <span>Refresh Statistics</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-3xl p-8 border border-violet-200 dark:border-violet-800">
        <div className="flex items-center space-x-4">
          <div className="p-4 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-2xl shadow-2xl">
            <HiUser className="text-3xl text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Profile Settings
            </h1>
            <p className="text-violet-700 dark:text-violet-300 mt-2 flex items-center space-x-2">
              <HiSparkles className="text-lg" />
              <span>Manage your account, preferences, and view your statistics</span>
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
        <nav className="flex">
          {[
            { id: 'profile', name: 'Profile', icon: <HiUser />, gradient: 'from-violet-500 to-purple-600' },
            { id: 'password', name: 'Security', icon: <MdSecurity />, gradient: 'from-red-500 to-pink-600' },
            // { id: 'preferences', name: 'Preferences', icon: <MdSettings />, gradient: 'from-blue-500 to-cyan-600' },
            { id: 'stats', name: 'Statistics', icon: <MdAnalytics />, gradient: 'from-green-500 to-emerald-600' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 py-4 px-6 font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400'
              }`}
            >
              {activeTab === tab.id && (
                <div className={`absolute inset-0 bg-gradient-to-r ${tab.gradient}`}></div>
              )}
              <div className="relative flex items-center justify-center space-x-2">
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.name}</span>
              </div>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 p-8">
        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'password' && renderPasswordTab()}
        {/* {activeTab === 'preferences' && renderPreferencesTab()} */}
        {activeTab === 'stats' && renderStatsTab()}
      </div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-180deg); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-shimmer { animation: shimmer 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default ProfilePage;
