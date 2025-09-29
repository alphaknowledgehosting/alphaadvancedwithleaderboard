import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import userApi from '../../api/userApi';
import xpApi from '../../api/xpApi';
import problemApi from '../../api/problemApi';
import submissionApi from '../../api/submissionApi';
import menteeApi from '../../api/menteeApi';

const AnalyticsPage = () => {
  const { showError } = useNotification();
  
  const [analytics, setAnalytics] = useState({
    users: null,
    problems: null,
    submissions: null,
    xp: null,
    batches: null
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [selectedPeriod]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      // Simulate analytics data - replace with actual API calls
      const [
        userStats,
        globalXPStats,
        problemStats,
        submissionStats,
        batchStats
      ] = await Promise.all([
        fetchUserAnalytics(),
        xpApi.getGlobalXPStats().catch(() => ({ success: false })),
        fetchProblemAnalytics(),
        fetchSubmissionAnalytics(),
        fetchBatchAnalytics()
      ]);

      setAnalytics({
        users: userStats,
        xp: globalXPStats.success ? globalXPStats.data : null,
        problems: problemStats,
        submissions: submissionStats,
        batches: batchStats
      });
    } catch (error) {
      showError('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Simulate analytics API calls
  const fetchUserAnalytics = async () => {
    // This would be replaced with actual API calls
    return {
      totalUsers: 1247,
      activeUsers: 892,
      newUsers: 156,
      userGrowth: 12.5,
      roleDistribution: [
        { role: 'Student', count: 980 },
        { role: 'Mentee', count: 45 },
        { role: 'Admin', count: 8 },
        { role: 'Developer', count: 4 }
      ],
      dailyActiveUsers: [
        { date: '2024-01-01', users: 234 },
        { date: '2024-01-02', users: 267 },
        { date: '2024-01-03', users: 298 },
        { date: '2024-01-04', users: 312 },
        { date: '2024-01-05', users: 289 },
        { date: '2024-01-06', users: 345 },
        { date: '2024-01-07', users: 378 }
      ]
    };
  };

  const fetchProblemAnalytics = async () => {
    return {
      totalProblems: 185,
      activeSolvers: 567,
      avgSuccessRate: 68.4,
      popularProblems: [
        { title: 'Two Sum', attempts: 1245, successRate: 72.3 },
        { title: 'Valid Parentheses', attempts: 987, successRate: 68.9 },
        { title: 'Reverse String', attempts: 876, successRate: 89.2 },
        { title: 'FizzBuzz', attempts: 754, successRate: 94.1 },
        { title: 'Binary Search', attempts: 698, successRate: 61.7 }
      ],
      difficultyStats: [
        { difficulty: 'Easy', count: 78, avgAttempts: 2.3 },
        { difficulty: 'Medium', count: 89, avgAttempts: 4.1 },
        { difficulty: 'Hard', count: 18, avgAttempts: 7.8 }
      ]
    };
  };

  const fetchSubmissionAnalytics = async () => {
    return {
      totalSubmissions: 15678,
      todaySubmissions: 234,
      acceptanceRate: 45.6,
      languageStats: [
        { language: 'JavaScript', count: 5432, percentage: 34.7 },
        { language: 'Python', count: 4567, percentage: 29.1 },
        { language: 'Java', count: 2345, percentage: 15.0 },
        { language: 'C++', count: 1876, percentage: 12.0 },
        { language: 'C', count: 987, percentage: 6.3 },
        { language: 'Other', count: 471, percentage: 3.0 }
      ],
      verdictStats: [
        { verdict: 'Accepted', count: 7149, percentage: 45.6 },
        { verdict: 'Wrong Answer', count: 4234, percentage: 27.0 },
        { verdict: 'Time Limit Exceeded', count: 2145, percentage: 13.7 },
        { verdict: 'Runtime Error', count: 1234, percentage: 7.9 },
        { verdict: 'Compilation Error', count: 916, percentage: 5.8 }
      ]
    };
  };

  const fetchBatchAnalytics = async () => {
    return {
      totalBatches: 34,
      activeBatches: 28,
      totalStudentsInBatches: 456,
      avgBatchSize: 16.3,
      batchPerformance: [
        { name: 'Web Development Batch', students: 25, avgXP: 1250, completion: 78 },
        { name: 'Data Structures', students: 30, avgXP: 980, completion: 65 },
        { name: 'Algorithm Mastery', students: 18, avgXP: 1890, completion: 89 },
        { name: 'Python Fundamentals', students: 22, avgXP: 750, completion: 56 }
      ]
    };
  };

  const renderOverviewTab = () => (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {analytics.users?.totalUsers?.toLocaleString()}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total Users</div>
          <div className="text-sm text-green-600 mt-1">
            +{analytics.users?.userGrowth}% this month
          </div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">
            {analytics.problems?.totalProblems}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Problems</div>
          <div className="text-sm text-blue-600 mt-1">
            {analytics.problems?.avgSuccessRate}% avg success rate
          </div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">
            {analytics.submissions?.totalSubmissions?.toLocaleString()}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total Submissions</div>
          <div className="text-sm text-orange-600 mt-1">
            {analytics.submissions?.todaySubmissions} today
          </div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">
            {analytics.xp?.totalXPAwarded?.toLocaleString()}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total XP Awarded</div>
          <div className="text-sm text-purple-600 mt-1">
            {analytics.users?.activeUsers} active users
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Active Users */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Daily Active Users
          </h3>
          {analytics.users?.dailyActiveUsers && (
            <div className="h-64 flex items-end space-x-2">
              {analytics.users.dailyActiveUsers.map((day, index) => {
                const maxUsers = Math.max(...analytics.users.dailyActiveUsers.map(d => d.users));
                const height = (day.users / maxUsers) * 100;
                
                return (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className="bg-blue-500 rounded-t transition-all duration-300 w-full min-h-1"
                      style={{ height: `${Math.max(height, 4)}%` }}
                      title={`${new Date(day.date).toLocaleDateString()}: ${day.users} users`}
                    ></div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(day.date).getDate()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* User Role Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            User Distribution by Role
          </h3>
          {analytics.users?.roleDistribution && (
            <div className="space-y-3">
              {analytics.users.roleDistribution.map((role) => {
                const percentage = (role.count / analytics.users.totalUsers * 100).toFixed(1);
                const colors = {
                  Student: 'bg-blue-500',
                  Mentee: 'bg-green-500',
                  Admin: 'bg-purple-500',
                  Developer: 'bg-orange-500'
                };
                
                return (
                  <div key={role.role} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${colors[role.role]}`}></div>
                      <span className="font-medium">{role.role}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{role.count}</div>
                      <div className="text-sm text-gray-500">{percentage}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top Problems */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Most Popular Problems
          </h3>
          {analytics.problems?.popularProblems && (
            <div className="space-y-3">
              {analytics.problems.popularProblems.slice(0, 5).map((problem, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {problem.title}
                    </div>
                    <div className="text-sm text-gray-500">
                      {problem.attempts} attempts
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-green-600">
                      {problem.successRate.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Language Usage */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Programming Languages
          </h3>
          {analytics.submissions?.languageStats && (
            <div className="space-y-2">
              {analytics.submissions.languageStats.slice(0, 5).map((lang) => (
                <div key={lang.language} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{lang.language}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${lang.percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-500 w-10">
                      {lang.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* XP Leaderboard */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Top Performers
          </h3>
          {analytics.xp?.topUsers && (
            <div className="space-y-3">
              {analytics.xp.topUsers.slice(0, 5).map((user, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      #{index + 1}
                    </span>
                  </div>
                  <img
                    src={user.avatar?.url || '/default-avatar.png'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white text-sm">
                      {user.name}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-blue-600">
                    {user.xp} XP
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderUsersTab = () => (
    <div className="space-y-8">
      {/* User Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {analytics.users?.totalUsers?.toLocaleString()}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total Users</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">
            {analytics.users?.activeUsers?.toLocaleString()}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Active Users</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">
            {analytics.users?.newUsers}
          </div>
          <div className="text-gray-600 dark:text-gray-400">New This Month</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">
            {analytics.users?.userGrowth}%
          </div>
          <div className="text-gray-600 dark:text-gray-400">Growth Rate</div>
        </div>
      </div>

      {/* User Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            User Registration Trend
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-4">📈</div>
              <p>Registration trend chart would go here</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            User Activity Heatmap
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-4">🔥</div>
              <p>Activity heatmap would go here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Role Distribution Detail */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Detailed Role Distribution
        </h3>
        {analytics.users?.roleDistribution && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Percentage
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Growth
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {analytics.users.roleDistribution.map((role) => {
                  const percentage = (role.count / analytics.users.totalUsers * 100).toFixed(1);
                  return (
                    <tr key={role.role}>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                        {role.role}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                        {role.count.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                        {percentage}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-green-600">+5.2%</span>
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
  );

  const renderProblemsTab = () => (
    <div className="space-y-8">
      {/* Problem Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {analytics.problems?.totalProblems}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total Problems</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">
            {analytics.problems?.activeSolvers}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Active Solvers</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">
            {analytics.problems?.avgSuccessRate}%
          </div>
          <div className="text-gray-600 dark:text-gray-400">Avg Success Rate</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">
            {analytics.submissions?.acceptanceRate}%
          </div>
          <div className="text-gray-600 dark:text-gray-400">Overall Acceptance</div>
        </div>
      </div>

      {/* Problem Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Difficulty Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Problems by Difficulty
          </h3>
          {analytics.problems?.difficultyStats && (
            <div className="space-y-4">
              {analytics.problems.difficultyStats.map((diff) => {
                const colors = {
                  Easy: 'bg-green-500',
                  Medium: 'bg-yellow-500',
                  Hard: 'bg-red-500'
                };
                
                return (
                  <div key={diff.difficulty} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${colors[diff.difficulty]}`}></div>
                      <div>
                        <div className="font-medium">{diff.difficulty}</div>
                        <div className="text-sm text-gray-500">
                          Avg {diff.avgAttempts} attempts
                        </div>
                      </div>
                    </div>
                    <div className="text-xl font-bold">
                      {diff.count}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Submission Verdicts */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Submission Verdicts
          </h3>
          {analytics.submissions?.verdictStats && (
            <div className="space-y-2">
              {analytics.submissions.verdictStats.map((verdict) => {
                const colors = {
                  'Accepted': 'bg-green-600',
                  'Wrong Answer': 'bg-red-600',
                  'Time Limit Exceeded': 'bg-yellow-600',
                  'Runtime Error': 'bg-orange-600',
                  'Compilation Error': 'bg-red-600'
                };
                
                return (
                  <div key={verdict.verdict} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{verdict.verdict}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${colors[verdict.verdict]}`}
                          style={{ width: `${verdict.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-500 w-12">
                        {verdict.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Popular Problems */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Most Popular Problems
        </h3>
        {analytics.problems?.popularProblems && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Problem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Attempts
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Success Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {analytics.problems.popularProblems.map((problem, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                      {problem.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {problem.attempts.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${
                        problem.successRate > 70 ? 'text-green-600' :
                        problem.successRate > 50 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {problem.successRate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-green-600">↗ +12%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderBatchesTab = () => (
    <div className="space-y-8">
      {/* Batch Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {analytics.batches?.totalBatches}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Total Batches</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">
            {analytics.batches?.activeBatches}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Active Batches</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">
            {analytics.batches?.totalStudentsInBatches}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Students in Batches</div>
        </div>
        
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">
            {analytics.batches?.avgBatchSize}
          </div>
          <div className="text-gray-600 dark:text-gray-400">Avg Batch Size</div>
        </div>
      </div>

      {/* Batch Performance */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Top Performing Batches
        </h3>
        {analytics.batches?.batchPerformance && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Batch Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Avg XP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Completion %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Performance
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {analytics.batches.batchPerformance.map((batch, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                      {batch.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {batch.students}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {batch.avgXP.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${batch.completion}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{batch.completion}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        batch.completion > 80 ? 'bg-green-100 text-green-800' :
                        batch.completion > 60 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {batch.completion > 80 ? 'Excellent' :
                         batch.completion > 60 ? 'Good' : 'Needs Attention'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="grid grid-cols-4 gap-6 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-300 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Comprehensive platform insights and performance metrics
            </p>
          </div>
          <select
            className="input-field w-auto"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: '📊' },
            { id: 'users', name: 'Users', icon: '👥' },
            { id: 'problems', name: 'Problems', icon: '🧩' },
            { id: 'batches', name: 'Batches', icon: '🎓' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'users' && renderUsersTab()}
      {activeTab === 'problems' && renderProblemsTab()}
      {activeTab === 'batches' && renderBatchesTab()}
    </div>
  );
};

export default AnalyticsPage;
