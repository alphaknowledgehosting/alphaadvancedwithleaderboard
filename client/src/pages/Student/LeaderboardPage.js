import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import xpApi from '../../api/xpApi';
import {
  FaTrophy,
  FaMedal,
  FaAward,
  FaCrown,
  FaFire,
  FaChevronDown,
  FaChevronUp,
  FaStar,
  FaChartLine,
  FaBullseye ,
  FaCalendarCheck,
  FaLightbulb,
  FaUsers,
  FaRocket,
  FaGem,
  FaBolt,
  FaShieldAlt,
  FaHome,
  FaArrowLeft,
  FaEnvelope,
  FaEye,
  FaUserShield
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiTrendingUp,
  HiAcademicCap,
  HiBadgeCheck,
  HiClock,
  HiUserGroup,
  HiStar,
  HiPuzzle,
  HiChartBar
} from 'react-icons/hi';
import {
  MdTrendingUp,
  MdEmail,
  MdAdminPanelSettings
} from 'react-icons/md';

const LeaderboardPage = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('all');
  const [userRank, setUserRank] = useState(null);
  const [showFullTable, setShowFullTable] = useState(true);

  // UTILITY FUNCTION: Safe number formatting
  const safeToLocaleString = (value) => {
    if (value === undefined || value === null || isNaN(value)) {
      return '0';
    }
    try {
      return value.toLocaleString();
    } catch (error) {
      return String(value);
    }
  };

  // UTILITY FUNCTION: Safe XP calculation
  const safeCalculateLevel = (xp) => {
    const safeXp = xp || 0;
    return Math.floor(safeXp / 100) + 1;
  };

  // UTILITY FUNCTION: Safe XP to next level
  const safeGetXpToNextLevel = (xp) => {
    const safeXp = xp || 0;
    const currentLevel = safeCalculateLevel(safeXp);
    const xpForNextLevel = currentLevel * 100;
    return xpForNextLevel - safeXp;
  };

  // UTILITY FUNCTION: Safe level progress
  const safeGetLevelProgress = (xp) => {
    const safeXp = xp || 0;
    const levelXp = safeXp % 100;
    return (levelXp / 100) * 100;
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await xpApi.getLeaderboard({
        timeframe,
        limit: 50
      });

      if (response.success) {
        const leaderboardData = response.data.leaderboard || [];
        setLeaderboard(leaderboardData);
        
        // Find current user's actual rank
        const currentUserRank = leaderboardData.findIndex(
          entry => entry._id === user?.id || entry.userId === user?.id
        );
        setUserRank(currentUserRank >= 0 ? currentUserRank + 1 : null);
      }
    } catch (error) {
      showError('Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return { 
          emoji: '🥇', 
          icon: FaCrown,
          bg: 'bg-gradient-to-r from-yellow-400 to-yellow-500', 
          text: 'text-yellow-900', 
          border: 'border-yellow-300',
          glow: 'shadow-yellow-200 dark:shadow-yellow-900/50'
        };
      case 2:
        return { 
          emoji: '🥈', 
          icon: FaTrophy,
          bg: 'bg-gradient-to-r from-gray-300 to-gray-400', 
          text: 'text-gray-900', 
          border: 'border-gray-300',
          glow: 'shadow-gray-200 dark:shadow-gray-900/50'
        };
      case 3:
        return { 
          emoji: '🥉', 
          icon: FaMedal,
          bg: 'bg-gradient-to-r from-orange-400 to-orange-500', 
          text: 'text-orange-900', 
          border: 'border-orange-300',
          glow: 'shadow-orange-200 dark:shadow-orange-900/50'
        };
      default:
        return { 
          emoji: '🏅', 
          icon: FaAward,
          bg: 'bg-gradient-to-r from-purple-400 to-blue-500', 
          text: 'text-purple-900', 
          border: 'border-purple-300',
          glow: 'shadow-purple-200 dark:shadow-purple-900/50'
        };
    }
  };

  // Check if current user
  const isCurrentUser = (entry) => {
    return entry._id === user?.id || entry.userId === user?.id;
  };

  const isAdmin = user && ['Admin', 'Developer'].includes(user.role);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Enhanced Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-2xl animate-pulse"></div>
        </div>

        <div className="relative max-w-7xl mx-auto p-6">
          <div className="animate-pulse">
            <div className="h-12 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-700 dark:to-blue-700 rounded-xl mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="h-32 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-700 dark:to-blue-700 rounded-2xl"></div>
              <div className="h-32 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-700 dark:to-blue-700 rounded-2xl"></div>
              <div className="h-32 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-700 dark:to-blue-700 rounded-2xl"></div>
            </div>
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="h-20 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-800 dark:to-blue-800 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
      {/* Enhanced Animated Background Elements */}
      <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-2xl animate-pulse"></div>
      </div>

      <div className="relative max-w-7xl mx-auto p-6 space-y-8">
        {/* Enhanced Header Section */}
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                <FaTrophy className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  🏆 Leaderboard
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiAcademicCap className="text-purple-500" />
                  <span>Compete with fellow learners, track your progress, and climb to the top!</span>
                </p>
              </div>
            </div>
            
            {/* Enhanced Back Button */}
            <div className="animate-fade-in-right">
              <a
                href="/"
                className="group flex items-center px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaHome className="mr-3 group-hover:-translate-x-1 transition-transform duration-200" />
                <span className="font-medium">Back to Home</span>
                <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <FaArrowLeft className="text-sm" />
                </div>
              </a>
            </div>
          </div>
          
          <div className="flex items-center justify-center mt-4 space-x-6 text-sm">
            <div className="flex items-center space-x-2 text-purple-600 dark:text-purple-400">
              <FaUsers className="w-4 h-4" />
              <span>{leaderboard.length} Participants</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
              <HiSparkles className="w-4 h-4" />
              <span>Real-time Rankings</span>
            </div>
            {isAdmin && (
              <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                <FaUserShield className="w-4 h-4" />
                <span>Admin View - Email Visible</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* User Rank Card */}
          {userRank && (
            <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <FaRocket className="w-5 h-5" />
                    <h3 className="text-lg font-semibold">Your Rank</h3>
                  </div>
                  <p className="text-purple-100 text-sm">
                    #{userRank} of {leaderboard.length}
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <HiSparkles className="w-4 h-4 text-yellow-300" />
                    <span className="text-sm">Level {safeCalculateLevel(user?.xp)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">#{userRank}</div>
                  <div className="text-purple-200 text-sm">{safeToLocaleString(user?.xp)} XP</div>
                </div>
              </div>
            </div>
          )}

          {/* Total XP Card */}
          <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <FaGem className="w-5 h-5" />
                  <h3 className="text-lg font-semibold">Total XP</h3>
                </div>
                <p className="text-blue-100 text-sm">Community earned</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">
                  {safeToLocaleString(leaderboard.reduce((sum, entry) => sum + (entry.xp || 0), 0))}
                </div>
                <div className="text-blue-200 text-sm">Experience Points</div>
              </div>
            </div>
          </div>

          {/* Top Performer Card */}
          {leaderboard.length > 0 && (
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <FaCrown className="w-5 h-5 text-yellow-300" />
                    <h3 className="text-lg font-semibold">Top Performer</h3>
                  </div>
                  <p className="text-emerald-100 text-sm">{leaderboard[0]?.name || 'N/A'}</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <FaStar className="w-3 h-3 text-yellow-300" />
                    <span className="text-xs">Level {safeCalculateLevel(leaderboard?.xp)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{safeToLocaleString(leaderboard?.xp)}</div>
                  <div className="text-emerald-200 text-sm">XP</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Timeframe Filter */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-lg p-6 mb-8 border border-purple-100/50 dark:border-purple-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-xl">
                <HiTrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Rankings</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Filter by time period</p>
              </div>
            </div>
            <div className="relative">
              <select
                className="px-4 py-2 bg-purple-50 dark:bg-purple-900/50 border border-purple-200 dark:border-purple-700 rounded-xl text-purple-700 dark:text-purple-300 font-medium focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none pr-10"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                style={{ backgroundImage: 'none' }}
              >
                <option value="all">🌟 All Time</option>
                <option value="month">📅 This Month</option>
                <option value="week">⚡ This Week</option>
              </select>
              <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-400 pointer-events-none text-sm" />
            </div>
          </div>
        </div>

        {/* Enhanced Leaderboard */}
        {leaderboard.length === 0 ? (
          <div className="text-center py-16">
            <div className="p-8 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-full inline-flex mb-6">
              <FaTrophy className="w-16 h-16 text-purple-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No rankings yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Be the first to earn XP and appear on the leaderboard! Start solving problems to climb the ranks.
            </p>
            <a 
              href="/problems" 
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <FaRocket className="w-4 h-4" />
              <span>Start Solving Problems</span>
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top 3 Podium - FIXED ARRAY INDICES */}
            {leaderboard.length >= 3 && (
              <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 rounded-2xl p-8 shadow-2xl">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">🏆 Hall of Fame</h3>
                  <p className="text-yellow-100">Top 3 Achievers</p>
                </div>
                <div className="flex justify-center items-end space-x-6">
                  {/* 2nd Place - FIXED */}
                  {leaderboard[1] && (
                    <div className="text-center text-white transform hover:scale-105 transition-all duration-300">
                      <div className="relative mb-4">
                        <img
                          src={leaderboard[1]?.avatar?.url || '/default-avatar.png'}
                          alt={leaderboard[1]?.name || 'User'}
                          className="w-16 h-16 rounded-full mx-auto border-4 border-gray-300 shadow-lg"
                        />
                        <div className="absolute -top-2 -right-2 bg-gray-400 rounded-full p-1">
                          <FaTrophy className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="font-bold text-lg">{leaderboard[1]?.name || 'User'}</div>
                      {isAdmin && leaderboard[1]?.email && (
                        <div className="text-xs text-gray-200 opacity-75 mb-1 flex items-center justify-center space-x-1">
                          <FaEnvelope className="w-3 h-3" />
                          <span>{leaderboard[1].email}</span>
                        </div>
                      )}
                      <div className="text-sm opacity-90 mb-2">{safeToLocaleString(leaderboard[1]?.xp)} XP</div>
                      <div className="bg-gray-300 rounded-xl p-3 h-20 flex items-center justify-center shadow-lg">
                        <span className="text-4xl">🥈</span>
                      </div>
                      <div className="text-xs mt-2 opacity-75">Level {safeCalculateLevel(leaderboard[1]?.xp)}</div>
                    </div>
                  )}

                  {/* 1st Place - FIXED */}
                  {leaderboard && (
                    <div className="text-center text-white transform hover:scale-105 transition-all duration-300">
                      <div className="relative mb-4">
                        <img
                          src={leaderboard?.avatar?.url || '/default-avatar.png'}
                          alt={leaderboard?.name || 'User'}
                          className="w-20 h-20 rounded-full mx-auto border-4 border-yellow-300 shadow-xl"
                        />
                        <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-2">
                          <FaCrown className="w-5 h-5 text-yellow-900" />
                        </div>
                      </div>
                      <div className="font-bold text-xl">{leaderboard?.name || 'User'}</div>
                      {isAdmin && leaderboard?.email && (
                        <div className="text-xs text-yellow-200 opacity-75 mb-1 flex items-center justify-center space-x-1">
                          <FaEnvelope className="w-3 h-3" />
                          <span>{leaderboard.email}</span>
                        </div>
                      )}
                      <div className="text-sm opacity-90 mb-3">{safeToLocaleString(leaderboard?.xp)} XP</div>
                      <div className="bg-yellow-400 rounded-xl p-4 h-24 flex items-center justify-center shadow-xl">
                        <span className="text-5xl">🥇</span>
                      </div>
                      <div className="text-sm mt-2 font-semibold">👑 Champion</div>
                      <div className="text-xs opacity-75">Level {safeCalculateLevel(leaderboard?.xp)}</div>
                    </div>
                  )}

                  {/* 3rd Place - FIXED */}
                  {leaderboard && (
                    <div className="text-center text-white transform hover:scale-105 transition-all duration-300">
                      <div className="relative mb-4">
                        <img
                          src={leaderboard?.avatar?.url || '/default-avatar.png'}
                          alt={leaderboard?.name || 'User'}
                          className="w-16 h-16 rounded-full mx-auto border-4 border-orange-300 shadow-lg"
                        />
                        <div className="absolute -top-2 -right-2 bg-orange-400 rounded-full p-1">
                          <FaMedal className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <div className="font-bold text-lg">{leaderboard?.name || 'User'}</div>
                      {isAdmin && leaderboard?.email && (
                        <div className="text-xs text-orange-200 opacity-75 mb-1 flex items-center justify-center space-x-1">
                          <FaEnvelope className="w-3 h-3" />
                          <span>{leaderboard.email}</span>
                        </div>
                      )}
                      <div className="text-sm opacity-90 mb-2">{safeToLocaleString(leaderboard?.xp)} XP</div>
                      <div className="bg-orange-400 rounded-xl p-3 h-20 flex items-center justify-center shadow-lg">
                        <span className="text-4xl">🥉</span>
                      </div>
                      <div className="text-xs mt-2 opacity-75">Level {safeCalculateLevel(leaderboard?.xp)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Full Rankings Table - LeetCode Style */}
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden border border-purple-100/50 dark:border-purple-900/50">
              <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/50 dark:to-blue-900/50 border-b border-purple-100/50 dark:border-purple-800/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FaChartLine className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Complete Rankings</h3>
                    {isAdmin && (
                      <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium">
                        <MdAdminPanelSettings className="w-4 h-4" />
                        <span>Admin Mode</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setShowFullTable(!showFullTable)}
                    className="flex items-center space-x-2 px-4 py-2 bg-purple-100 dark:bg-purple-800 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-700 transition-all"
                  >
                    <span>{showFullTable ? 'Collapse' : 'Expand'}</span>
                    {showFullTable ? <FaChevronUp /> : <FaChevronDown />}
                  </button>
                </div>
              </div>

              {showFullTable && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200/50 dark:divide-gray-700/50">
                    <thead className="bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          <div className="flex items-center space-x-2">
                            <span>Rank</span>
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          <div className="flex items-center space-x-2">
                            <FaUsers className="text-purple-500" />
                            <span>Learner</span>
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          <div className="flex items-center space-x-2">
                            <HiSparkles className="text-green-500" />
                            <span>Level & Progress</span>
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          <div className="flex items-center space-x-2">
                            <FaGem className="text-yellow-500" />
                            <span>Experience</span>
                          </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                          <div className="flex items-center space-x-2">
                            <FaTrophy className="text-blue-500" />
                            <span>Achievement</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200/50 dark:divide-gray-700/50">
                      {leaderboard.map((entry, index) => {
                        const rank = index + 1;
                        const badge = getRankBadge(rank);
                        const currentUser = isCurrentUser(entry);
                        const level = safeCalculateLevel(entry.xp);
                        const progress = safeGetLevelProgress(entry.xp);
                        const Icon = badge.icon;
                        
                        return (
                          <tr 
                            key={entry._id || entry.userId || index} 
                            className={`transition-all duration-200 ${
                              currentUser 
                                ? 'bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/30 dark:to-blue-900/30 border-l-4 border-purple-500' 
                                : 'hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-blue-50/50 dark:hover:from-purple-900/10 dark:hover:to-blue-900/10'
                            }`}
                          >
                            <td className="px-6 py-6 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-full ${badge.bg} shadow-lg ${badge.glow}`}>
                                  <Icon className={`w-4 h-4 ${badge.text}`} />
                                </div>
                                <div className="flex flex-col">
                                  <span className={`text-xl font-bold ${currentUser ? 'text-purple-600 dark:text-purple-400' : 'text-gray-900 dark:text-white'}`}>
                                    #{rank}
                                  </span>
                                  {currentUser && (
                                    <span className="text-xs text-purple-500 font-medium">You</span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-6 whitespace-nowrap">
                              <div className="flex items-center space-x-4">
                                <div className="relative">
                                  <img
                                    src={entry.avatar?.url || '/default-avatar.png'}
                                    alt={entry.name || 'User'}
                                    className={`w-12 h-12 rounded-full ring-2 ${currentUser ? 'ring-purple-300' : 'ring-gray-200 dark:ring-gray-600'}`}
                                  />
                                  {rank <= 3 && (
                                    <div className="absolute -top-1 -right-1">
                                      <span className="text-lg">{badge.emoji}</span>
                                    </div>
                                  )}
                                </div>
                                <div className="space-y-1">
                                  <div className={`font-semibold ${currentUser ? 'text-purple-600 dark:text-purple-400' : 'text-gray-900 dark:text-white'}`}>
                                    {entry.name || 'User'}
                                  </div>
                                  
                                  {/* ADMIN EMAIL DISPLAY - FIXED */}
                                  {isAdmin && entry.email && (
                                    <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                                      <MdEmail className="w-3 h-3 text-purple-500" />
                                      <span className="font-mono">{entry.email}</span>
                                    </div>
                                  )}
                                  
                                  {entry.role && entry.role !== 'Student' && (
                                    <div className="flex items-center space-x-1">
                                      <FaShieldAlt className="w-3 h-3 text-purple-500" />
                                      <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">{entry.role}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-6 whitespace-nowrap">
                              <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                  <HiSparkles className="w-4 h-4 text-green-500" />
                                  <span className="px-2 py-1 text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-full">
                                    Level {level}
                                  </span>
                                </div>
                                <div className="w-24">
                                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    <span>{Math.floor(progress)}%</span>
                                    <span>{safeGetXpToNextLevel(entry.xp)} XP to go</span>
                                  </div>
                                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full transition-all duration-500 ${
                                        currentUser 
                                          ? 'bg-gradient-to-r from-purple-500 to-blue-500' 
                                          : 'bg-gradient-to-r from-purple-400 to-blue-400'
                                      }`}
                                      style={{ width: `${progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-6 whitespace-nowrap">
                              <div className="text-right">
                                <div className="text-xl font-bold text-gray-900 dark:text-white">
                                  {safeToLocaleString(entry.xp)}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-end space-x-1">
                                  <FaGem className="w-3 h-3 text-purple-400" />
                                  <span>XP</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-6 whitespace-nowrap">
                              <div className="flex flex-col items-center space-y-2">
                                {rank <= 10 ? (
                                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${badge.bg} ${badge.text} ${badge.border} border shadow-lg transform hover:scale-105 transition-all`}>
                                    {rank === 1 && '👑 Champion'}
                                    {rank === 2 && '🥈 Runner-up'}
                                    {rank === 3 && '🥉 Third Place'}
                                    {rank > 3 && rank <= 10 && `🏅 Top ${rank}`}
                                  </span>
                                ) : (
                                  <span className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                                    Rising Star ⭐
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Leaderboard Info */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-900/30 dark:via-indigo-900/30 dark:to-purple-900/30 rounded-2xl p-8 border border-blue-100/50 dark:border-blue-800/50">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <FaBullseye  className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h3 className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                How to Climb the Leaderboard
              </h3>
            </div>
            <p className="text-blue-700 dark:text-blue-300 max-w-2xl mx-auto">
              Follow these strategies to earn more XP and rise through the ranks
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-blue-100/50 dark:border-blue-800/50 transform hover:scale-105 transition-all duration-300">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 rounded-xl">
                  <FaRocket className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-100">Solve Problems</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">Earn XP for each solution</p>
                </div>
              </div>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <li className="flex items-center space-x-2">
                  <HiSparkles className="w-4 h-4 text-green-500" />
                  <span>Easy: 50 XP</span>
                </li>
                <li className="flex items-center space-x-2">
                  <HiLightningBolt  className="w-4 h-4 text-yellow-500" />
                  <span>Medium: 100 XP</span>
                </li>
                <li className="flex items-center space-x-2">
                  <HiLightningBolt className="w-4 h-4 text-red-500" />
                  <span>Hard: 200 XP</span>
                </li>
              </ul>
            </div>
                          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-blue-100/50 dark:border-blue-800/50 transform hover:scale-105 transition-all duration-300">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/50 dark:to-red-900/50 rounded-xl">
                  <FaFire className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-100">Maintain Streaks</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">Daily solving bonuses</p>
                </div>
              </div>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <li className="flex items-center space-x-2">
                  <FaCalendarCheck className="w-4 h-4 text-orange-500" />
                  <span>3 days: +10% bonus</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FaCalendarCheck className="w-4 h-4 text-orange-500" />
                  <span>7 days: +25% bonus</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FaCalendarCheck className="w-4 h-4 text-orange-500" />
                  <span>30 days: +50% bonus</span>
                </li>
              </ul>
            </div>

            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-blue-100/50 dark:border-blue-800/50 transform hover:scale-105 transition-all duration-300">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-3 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/50 dark:to-blue-900/50 rounded-xl">
                  <FaBolt className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-100">Optimize Strategy</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">Maximize your XP</p>
                </div>
              </div>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <li className="flex items-center space-x-2">
                  <FaLightbulb className="w-4 h-4 text-yellow-500" />
                  <span>Avoid hints for max XP</span>
                </li>
                <li className="flex items-center space-x-2">
                  <HiClock className="w-4 h-4 text-blue-500" />
                  <span>Speed bonuses available</span>
                </li>
                <li className="flex items-center space-x-2">
                  <HiBadgeCheck className="w-4 h-4 text-green-500" />
                  <span>First attempt bonus</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 text-center">
            <a 
              href="/problems" 
              className="inline-flex items-center space-x-3 px-8 py-4 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:from-purple-700 hover:via-blue-700 hover:to-cyan-700"
            >
              <FaRocket className="w-5 h-5" />
              <span>Start Your Journey</span>
              <HiSparkles className="w-5 h-5" />
            </a>
          </div>
        </div>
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
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes text-shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-slide-in-up { animation: slide-in-up 0.8s ease-out; }
        .animate-fade-in-right { animation: fade-in-right 0.6s ease-out; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out; }
        .animate-text-shimmer { 
          animation: text-shimmer 3s ease-in-out infinite;
          background-size: 200% auto;
        }
        .animate-fade-in { animation: fade-in-up 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default LeaderboardPage;

            
