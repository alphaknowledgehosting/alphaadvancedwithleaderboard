import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import userApi from '../../api/userApi';
import xpApi from '../../api/xpApi';
import submissionApi from '../../api/submissionApi';
import noteApi from '../../api/noteApi';
import problemApi from '../../api/problemApi';
import { 
  FaTrophy,
  FaFire,
  FaCode,
  FaBullseye,
  FaCalendarDay,
  FaLightbulb,
  FaGift,
  FaChartLine,
  FaBookOpen,
  FaPuzzlePiece,
  FaNotesMedical,
  FaUserGraduate,
  FaStar,
  FaClock,
  FaArrowRight,
  FaCheck,
  FaTimes,
  FaExclamationTriangle,
  FaPlay,
  FaEdit,
  FaEye
} from 'react-icons/fa';
import { 
  MdTrendingUp, 
  MdAccessTime, 
  MdCheck, 
  MdClose,
  MdError,
  MdWarning,
  MdTimer,
  MdFlashOn
} from 'react-icons/md';
import { 
  HiSparkles, 
  HiLightningBolt, 
  HiTrendingUp,
  HiAcademicCap,
  HiBookOpen,
  HiPuzzle
} from 'react-icons/hi';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [dashboardData, setDashboardData] = useState({
    stats: null,
    xpStats: null,
    recentXP: [],
    recentSubmissions: [],
    recentNotes: [],
    leaderboardPosition: null
  });
  const [loading, setLoading] = useState(true);
  const [problemCache, setProblemCache] = useState(new Map());

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // UPDATED: Fetch comprehensive dashboard data including XP stats
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      console.log('🔄 Fetching comprehensive dashboard data...');

      // First, load problem cache for XP history enrichment
      const problemsResponse = await problemApi.getProblems({ limit: 1000 }).catch(() => ({ success: false }));
      let problemMap = new Map();
      
      if (problemsResponse.success && problemsResponse.data.problems) {
        problemsResponse.data.problems.forEach(problem => {
          problemMap.set(problem._id.toString(), {
            title: problem.title,
            difficulty: problem.difficulty
          });
        });
        setProblemCache(problemMap);
        console.log('✅ Loaded', problemMap.size, 'problems into cache');
      }

      const [
        userStatsResponse,
        xpStatsResponse,
        xpHistoryResponse,
        submissionsResponse,
        notesResponse,
        leaderboardResponse
      ] = await Promise.all([
        userApi.getStats().catch(() => ({ success: false })),
        xpApi.getXPStats().catch(() => ({ success: false })),
        xpApi.getXPHistory({ limit: 5 }).catch(() => ({ success: false })),
        submissionApi.getUserSubmissions({ limit: 5 }).catch(() => ({ success: false })),
        noteApi.getUserNotes({ limit: 4 }).catch(() => ({ success: false })),
        xpApi.getLeaderboard({ limit: 100 }).catch(() => ({ success: false }))
      ]);

      console.log('📊 Dashboard API Responses:', {
        userStats: userStatsResponse.success,
        xpStats: xpStatsResponse.success,
        xpHistory: xpHistoryResponse.success,
        submissions: submissionsResponse.success,
        notes: notesResponse.success,
        leaderboard: leaderboardResponse.success
      });

      const newData = {};

      // UPDATED: Combine user stats with comprehensive XP stats
      if (userStatsResponse.success || xpStatsResponse.success) {
        const userStats = userStatsResponse.success ? userStatsResponse.data.stats : {};
        const xpStats = xpStatsResponse.success ? xpStatsResponse.data : {};
        
        // Use XP stats as primary source, fallback to user stats
        newData.stats = {
          totalXP: xpStats.totalXP || xpStats.currentXP || userStats.totalXP || user?.xp || 0,
          currentXP: xpStats.currentXP || userStats.currentXP || user?.xp || 0,
          problemsSolved: xpStats.problemsSolved || userStats.problemsSolved || 0,
          currentStreak: xpStats.currentStreak || userStats.currentStreak || 0,
          longestStreak: xpStats.longestStreak || userStats.longestStreak || 0,
          totalDaysWithActivity: xpStats.totalDaysWithActivity || 0,
          totalDaysWithProblems: xpStats.totalDaysWithProblems || 0,
          totalSubmissions: xpStats.totalSubmissions || userStats.totalSubmissions || 0,
          accuracy: xpStats.accuracy || userStats.accuracy || 0,
          hintsUsed: xpStats.hintsUsed || 0,
          achievements: xpStats.achievements || 0,
          spentXP: xpStats.spentXP || 0
        };

        newData.xpStats = xpStats;
        
        console.log('✅ Combined stats loaded:', {
          totalXP: newData.stats.totalXP,
          problemsSolved: newData.stats.problemsSolved,
          currentStreak: newData.stats.currentStreak,
          totalDaysWithActivity: newData.stats.totalDaysWithActivity,
          accuracy: newData.stats.accuracy
        });
      }

      // ENHANCED: Enrich XP history with problem names
      if (xpHistoryResponse.success && xpHistoryResponse.data.xpLogs) {
        console.log('📋 Enriching XP history with problem names...');
        
        const enrichedXP = [];
        for (const log of xpHistoryResponse.data.xpLogs) {
          const enrichedLog = { ...log };
          
          let problemId = null;
          if (log.problemId) {
            problemId = log.problemId.toString();
          } else if (log.metadata?.problemId) {
            problemId = log.metadata.problemId.toString();
          }
          
          if (log.type === 'problem_solved' && problemId) {
            const problemData = problemMap.get(problemId);
            if (problemData) {
              enrichedLog.problemTitle = problemData.title;
              enrichedLog.problemDifficulty = problemData.difficulty;
              enrichedLog.description = `Solved: ${problemData.title}`;
              console.log(`✅ Enriched: ${problemData.title}`);
            }
          }
          
          enrichedXP.push(enrichedLog);
        }
        
        newData.recentXP = enrichedXP;
        console.log('✅ XP history enriched:', enrichedXP.length, 'entries');
      }

      if (submissionsResponse.success) {
        newData.recentSubmissions = submissionsResponse.data.submissions;
      }

      if (notesResponse.success) {
        newData.recentNotes = notesResponse.data.notes;
      }

      if (leaderboardResponse.success) {
        const position = leaderboardResponse.data.leaderboard.findIndex(
          entry => entry._id === user?.id || entry.userId === user?.id
        );
        newData.leaderboardPosition = position >= 0 ? position + 1 : null;
      }

      setDashboardData(newData);
      console.log('✅ Dashboard data loaded successfully');
      
    } catch (error) {
      console.error('❌ Dashboard fetch error:', error);
      showError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateLevel = (xp) => {
    return Math.floor(xp / 100) + 1;
  };

  const calculateLevelProgress = (xp) => {
    const currentLevelXP = (calculateLevel(xp) - 1) * 100;
    const xpInCurrentLevel = xp - currentLevelXP;
    return (xpInCurrentLevel / 100) * 100;
  };

  const calculateXPToNextLevel = (xp) => {
    const currentLevel = calculateLevel(xp);
    const xpForNextLevel = currentLevel * 100;
    return xpForNextLevel - xp;
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'Accepted': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Wrong Answer': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      case 'Time Limit Exceeded': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600';
    }
  };

  const getVerdictIcon = (verdict) => {
    switch (verdict) {
      case 'Accepted': return <FaCheck className="text-sm" />;
      case 'Wrong Answer': return <FaTimes className="text-sm" />;
      case 'Time Limit Exceeded': return <MdTimer className="text-sm" />;
      default: return <MdError className="text-sm" />;
    }
  };

  const getXPTypeIcon = (type) => {
    switch (type) {
      case 'problem_solved': return <FaCheck className="text-green-500" />;
      case 'hint_used': return <FaLightbulb className="text-yellow-500" />;
      case 'bonus': return <FaGift className="text-purple-500" />;
      case 'achievement': return <FaTrophy className="text-yellow-500" />;
      default: return <FaChartLine className="text-blue-500" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          {/* Header skeleton */}
          <div className="mb-8">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded-lg w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-1/2"></div>
          </div>
          
          {/* Level card skeleton */}
          <div className="h-40 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-700 dark:to-gray-600 rounded-xl mb-8"></div>
          
          {/* Stats cards skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-300 dark:bg-gray-700 rounded-xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
            ))}
          </div>
          
          {/* Content skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Enhanced Welcome Header with animations */}
      <div className="mb-8 animate-fade-in-up">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <HiSparkles className="text-3xl text-yellow-500 animate-pulse" />
            <div className="absolute inset-0 bg-yellow-400 blur-md opacity-30 animate-ping"></div>
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center space-x-2">
              <FaUserGraduate className="text-purple-500" />
              <span>Ready to continue your learning journey?</span>
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Level Progress Card with animations */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 rounded-2xl p-8 text-white shadow-2xl animate-slide-in-up">
        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full blur-lg animate-float-delayed"></div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="animate-fade-in-left">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <HiLightningBolt className="text-2xl text-yellow-300 animate-bounce" />
                </div>
                <h2 className="text-3xl font-bold">
                  Level {calculateLevel(dashboardData.stats?.currentXP || 0)}
                </h2>
              </div>
              <p className="text-blue-100 flex items-center space-x-2">
                <FaStar className="text-yellow-300" />
                <span>{(dashboardData.stats?.currentXP || 0).toLocaleString()} XP • {calculateXPToNextLevel(dashboardData.stats?.currentXP || 0)} XP to next level</span>
              </p>
              {dashboardData.stats?.spentXP > 0 && (
                <p className="text-blue-200 text-sm mt-2 flex items-center space-x-2">
                  <FaLightbulb className="text-yellow-300" />
                  <span>
                    Total earned: {(dashboardData.stats?.totalXP || 0).toLocaleString()} XP 
                    (Spent: {dashboardData.stats.spentXP.toLocaleString()} XP on hints)
                  </span>
                </p>
              )}
            </div>
            
            <div className="text-right animate-fade-in-right">
              {dashboardData.leaderboardPosition ? (
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                  <div className="flex items-center space-x-2 mb-1">
                    <FaTrophy className="text-2xl text-yellow-300 animate-bounce" />
                    <div className="text-3xl font-bold">#{dashboardData.leaderboardPosition}</div>
                  </div>
                  <div className="text-blue-100 text-sm">Leaderboard Rank</div>
                </div>
              ) : (
                <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                  <div className="text-3xl font-bold">{(dashboardData.stats?.currentXP || 0).toLocaleString()}</div>
                  <div className="text-blue-100 text-sm">Current XP</div>
                </div>
              )}
            </div>
          </div>
          
          {/* Enhanced Level Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-sm text-blue-100 mb-2">
              <span className="flex items-center space-x-1">
                <MdFlashOn />
                <span>Level {calculateLevel(dashboardData.stats?.currentXP || 0)}</span>
              </span>
              <span className="font-bold">{calculateLevelProgress(dashboardData.stats?.currentXP || 0).toFixed(1)}%</span>
              <span className="flex items-center space-x-1">
                <HiTrendingUp />
                <span>Level {calculateLevel(dashboardData.stats?.currentXP || 0) + 1}</span>
              </span>
            </div>
            <div className="relative bg-white/20 rounded-full h-4 overflow-hidden backdrop-blur-sm">
              <div
                className="absolute inset-0 bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 rounded-full transition-all duration-1000 ease-out animate-progress-fill"
                style={{ width: `${calculateLevelProgress(dashboardData.stats?.currentXP || 0)}%` }}
              >
                <div className="absolute inset-0 bg-white/30 animate-shimmer"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Statistics Cards */}
      {dashboardData.stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-slide-in-up">
          <div className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700 animate-bounce-in">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaPuzzlePiece className="text-2xl text-green-600 dark:text-green-400" />
              </div>
              <HiTrendingUp className="text-green-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
              {dashboardData.stats.problemsSolved}
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Problems Solved</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaCheck className="text-green-500" />
              <span>Lifetime total</span>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700 animate-bounce-in" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaCalendarDay className="text-2xl text-orange-600 dark:text-orange-400" />
              </div>
              <MdTrendingUp className="text-orange-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
              {dashboardData.stats.totalDaysWithActivity}
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Active Days</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaClock className="text-orange-500" />
              <span>Days with activity</span>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700 animate-bounce-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaFire className="text-2xl text-purple-600 dark:text-purple-400 animate-pulse" />
              </div>
              <HiLightningBolt className="text-purple-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
              {dashboardData.stats.currentStreak}
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Current Streak</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaFire className="text-purple-500" />
              <span>Consecutive days</span>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700 animate-bounce-in" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl group-hover:scale-110 transition-transform">
                <FaBullseye className="text-2xl text-red-600 dark:text-red-400" />
              </div>
              <MdTrendingUp className="text-red-500 opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-1">
              {Math.round(dashboardData.stats.accuracy * 100) / 100}%
            </div>
            <div className="text-gray-600 dark:text-gray-400 font-medium">Accuracy</div>
            <div className="text-xs text-gray-500 mt-2 flex items-center space-x-1">
              <FaBullseye className="text-red-500" />
              <span>Success rate</span>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Enhanced Recent XP Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-slide-in-left">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl">
                <HiSparkles className="text-xl text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent XP Activity
              </h2>
            </div>
            <a 
              href="/progress" 
              className="group flex items-center space-x-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-all duration-200 hover:translate-x-1"
            >
              <span>View All</span>
              <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
          
          {dashboardData.recentXP && dashboardData.recentXP.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recentXP.map((log, index) => (
                <div 
                  key={log._id} 
                  className="group flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                      {getXPTypeIcon(log.type)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white flex items-center space-x-2">
                        <span>{log.description}</span>
                        {log.type === 'problem_solved' && (
                          <span className="text-xs bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded-full border border-orange-200 dark:border-orange-800 font-semibold">
                            SOLVED
                          </span>
                        )}
                        {log.problemDifficulty && (
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getDifficultyColor(log.problemDifficulty)}`}>
                            {log.problemDifficulty}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-2 mt-1">
                        <MdAccessTime />
                        <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center space-x-1 ${
                    log.type === 'problem_solved' ? 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' :
                    log.type === 'hint_used' ? 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800' :
                    log.type === 'achievement' ? 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800' :
                    'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                  }`}>
                    <span>{log.delta > 0 ? '+' : ''}{log.delta}</span>
                    <span className="text-xs">XP</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 animate-fade-in">
              <div className="relative inline-block">
                <FaChartLine className="text-6xl text-gray-300 dark:text-gray-600 mb-4 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-xl animate-ping"></div>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4 font-medium">No XP activity yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Start solving problems to earn XP and see your progress!</p>
            </div>
          )}
        </div>

        {/* Enhanced Recent Submissions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-slide-in-right">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl">
                <FaCode className="text-xl text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Submissions
              </h2>
            </div>
            <a 
              href="/submissions" 
              className="group flex items-center space-x-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-all duration-200 hover:translate-x-1"
            >
              <span>View All</span>
              <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
          
          {dashboardData.recentSubmissions && dashboardData.recentSubmissions.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recentSubmissions.map((submission, index) => (
                <div 
                  key={submission._id} 
                  className="group flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex-1">
                    <a
                      href={`/problems/${submission.problemId?._id}`}
                      className="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors group-hover:underline flex items-center space-x-2"
                    >
                      <FaPuzzlePiece className="text-sm" />
                      <span>{submission.problemId?.title || 'Problem'}</span>
                    </a>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <MdAccessTime />
                        <span>{new Date(submission.createdAt).toLocaleDateString()}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <FaCode />
                        <span>{submission.language}</span>
                      </span>
                      {submission.problemId?.difficulty && (
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(submission.problemId.difficulty)}`}>
                          {submission.problemId.difficulty}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`flex items-center space-x-2 px-3 py-2 text-xs font-semibold rounded-xl ${getVerdictColor(submission.verdict)}`}>
                    {getVerdictIcon(submission.verdict)}
                    <span>{submission.verdict}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 animate-fade-in">
              <div className="relative inline-block">
                <FaCode className="text-6xl text-gray-300 dark:text-gray-600 mb-4 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 blur-xl animate-ping"></div>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4 font-medium">No submissions yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Start coding to see your submissions and track progress!</p>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Recent Notes & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Enhanced Recent Notes */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-slide-in-left">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl">
                <FaNotesMedical className="text-xl text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Notes
              </h2>
            </div>
            <a 
              href="/notes" 
              className="group flex items-center space-x-1 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium transition-all duration-200 hover:translate-x-1"
            >
              <span>View All</span>
              <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
          
          {dashboardData.recentNotes && dashboardData.recentNotes.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.recentNotes.map((note, index) => (
                <div 
                  key={note._id} 
                  className="group p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <a
                    href={`/problems/${note.problemId?._id}/notes`}
                    className="font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors group-hover:underline flex items-center space-x-2"
                  >
                    <FaEdit className="text-sm text-yellow-500" />
                    <span>{note.title || 'Untitled Note'}</span>
                  </a>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                    {note.content || 'No content'}
                  </p>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-3 flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <MdAccessTime />
                      <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                    </span>
                    {note.problemId?.title && (
                      <span className="flex items-center space-x-1">
                        <FaPuzzlePiece />
                        <span className="truncate">{note.problemId.title}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 animate-fade-in">
              <div className="relative inline-block">
                <FaNotesMedical className="text-6xl text-gray-300 dark:text-gray-600 mb-4 animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 blur-xl animate-ping"></div>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4 font-medium">No notes yet</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Create notes while solving problems to track your insights!</p>
            </div>
          )}
        </div>

        {/* Enhanced Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-slide-in-right">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl">
              <FaPlay className="text-xl text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Quick Actions
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <a
              href="/problems"
              className="group p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-800/30 dark:hover:to-indigo-800/30 transition-all duration-300 text-center border border-blue-200 dark:border-blue-800 transform hover:scale-105 hover:-translate-y-1 shadow-lg hover:shadow-xl animate-bounce-in"
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                <HiPuzzle className="text-blue-600 dark:text-blue-400 mx-auto" />
              </div>
              <div className="font-bold text-blue-900 dark:text-blue-100 mb-2">Solve Problems</div>
              <div className="text-xs text-blue-600 dark:text-blue-400">Practice coding skills</div>
            </a>

            <a
              href="/leaderboard"
              className="group p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl hover:from-green-100 hover:to-emerald-100 dark:hover:from-green-800/30 dark:hover:to-emerald-800/30 transition-all duration-300 text-center border border-green-200 dark:border-green-800 transform hover:scale-105 hover:-translate-y-1 shadow-lg hover:shadow-xl animate-bounce-in"
              style={{ animationDelay: '0.1s' }}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                <FaTrophy className="text-green-600 dark:text-green-400 mx-auto animate-pulse" />
              </div>
              <div className="font-bold text-green-900 dark:text-green-100 mb-2">Leaderboard</div>
              <div className="text-xs text-green-600 dark:text-green-400">
                {dashboardData.leaderboardPosition ? `Rank #${dashboardData.leaderboardPosition}` : 'See rankings'}
              </div>
            </a>

            <a
              href="/progress"
              className="group p-6 bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-xl hover:from-purple-100 hover:to-violet-100 dark:hover:from-purple-800/30 dark:hover:to-violet-800/30 transition-all duration-300 text-center border border-purple-200 dark:border-purple-800 transform hover:scale-105 hover:-translate-y-1 shadow-lg hover:shadow-xl animate-bounce-in"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                <FaChartLine className="text-purple-600 dark:text-purple-400 mx-auto" />
              </div>
              <div className="font-bold text-purple-900 dark:text-purple-100 mb-2">View Progress</div>
              <div className="text-xs text-purple-600 dark:text-purple-400">Detailed analytics</div>
            </a>

            <a
              href="/courses"
              className="group p-6 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl hover:from-orange-100 hover:to-red-100 dark:hover:from-orange-800/30 dark:hover:to-red-800/30 transition-all duration-300 text-center border border-orange-200 dark:border-orange-800 transform hover:scale-105 hover:-translate-y-1 shadow-lg hover:shadow-xl animate-bounce-in"
              style={{ animationDelay: '0.3s' }}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                <HiAcademicCap className="text-orange-600 dark:text-orange-400 mx-auto" />
              </div>
              <div className="font-bold text-orange-900 dark:text-orange-100 mb-2">Browse Courses</div>
              <div className="text-xs text-orange-600 dark:text-orange-400">Learning paths</div>
            </a>
          </div>
        </div>
      </div>

      {/* Enhanced Additional Stats Summary */}
      {dashboardData.stats && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-fade-in-up">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-pink-500 to-red-500 rounded-xl">
              <FaChartLine className="text-xl text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Progress Summary
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800 animate-bounce-in">
              <div className="flex items-center justify-center mb-2">
                <FaFire className="text-3xl text-blue-600 dark:text-blue-400 animate-pulse" />
              </div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">{dashboardData.stats.longestStreak}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Longest Streak</div>
            </div>

            <div className="text-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800 animate-bounce-in" style={{ animationDelay: '0.1s' }}>
              <div className="flex items-center justify-center mb-2">
                <FaCode className="text-3xl text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">{dashboardData.stats.totalSubmissions}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Submissions</div>
            </div>

            <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800 animate-bounce-in" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center justify-center mb-2">
                <FaLightbulb className="text-3xl text-yellow-600 dark:text-yellow-400 animate-pulse" />
              </div>
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">{dashboardData.stats.hintsUsed || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Hints Used</div>
            </div>

            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-red-50 dark:from-pink-900/20 dark:to-red-900/20 rounded-xl border border-pink-200 dark:border-pink-800 animate-bounce-in" style={{ animationDelay: '0.3s' }}>
              <div className="flex items-center justify-center mb-2">
                <FaTrophy className="text-3xl text-pink-600 dark:text-pink-400 animate-bounce" />
              </div>
              <div className="text-2xl font-bold text-pink-600 dark:text-pink-400 mb-1">{dashboardData.stats.achievements || 0}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">Achievements</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
