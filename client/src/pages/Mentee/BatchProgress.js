import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import menteeApi from '../../api/menteeApi';

const BatchProgress = () => {
  const { batchId } = useParams();
  const { showError } = useNotification();
  
  const [batch, setBatch] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');

  useEffect(() => {
    if (batchId) {
      fetchBatchData();
    }
  }, [batchId]);

  const fetchBatchData = async () => {
    setLoading(true);
    try {
      const [batchResponse, progressResponse, studentsResponse] = await Promise.all([
        menteeApi.getBatch(batchId),
        menteeApi.getBatchProgress(batchId),
        menteeApi.getBatchStudents(batchId)
      ]);

      if (batchResponse.success) {
        setBatch(batchResponse.data.batch);
      }

      if (progressResponse.success) {
        setProgressData(progressResponse.data);
      }

      if (studentsResponse.success) {
        setStudents(studentsResponse.data.batch.students);
      }
    } catch (error) {
      showError('Failed to fetch batch progress data');
    } finally {
      setLoading(false);
    }
  };

  const getActivityColor = (days) => {
    if (days <= 1) return 'bg-green-500';
    if (days <= 3) return 'bg-yellow-500';
    if (days <= 7) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const calculateDaysSinceActive = (lastActive) => {
    if (!lastActive) return 999;
    return Math.floor((new Date() - new Date(lastActive)) / (1000 * 60 * 60 * 24));
  };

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
        </div>
      </div>
    );
  }

  if (!batch) {
    return (
      <div className="max-w-7xl mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Batch not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <nav className="mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <a href="/mentee/dashboard" className="hover:text-blue-600">Dashboard</a>
            <span>/</span>
            <a href="/mentee/batches" className="hover:text-blue-600">Batches</a>
            <span>/</span>
            <span className="text-gray-900 dark:text-white">{batch.name}</span>
          </div>
        </nav>
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {batch.name} - Progress Tracking
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Monitor your students' learning progress and engagement
            </p>
          </div>
          <div className="flex space-x-3">
            <a
              href={`/mentee/batches/${batchId}`}
              className="btn-secondary"
            >
              Batch Details
            </a>
            <a
              href={`/mentee/students?batch=${batchId}`}
              className="btn-primary"
            >
              Individual Tracking
            </a>
          </div>
        </div>
      </div>

      {/* Overview Statistics */}
      {progressData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <div className="text-3xl font-bold text-blue-600">{progressData.totalStudents}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Students</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-green-600">
              {students.filter(s => calculateDaysSinceActive(s.userId.lastActive) <= 7).length}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Active This Week</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-orange-600">
              {progressData.overallStats?.reduce((sum, stat) => sum + stat.count, 0) || 0}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Total Submissions</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-purple-600">
              {(progressData.overallStats?.find(s => s._id === 'Accepted')?.count || 0)}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Problems Solved</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Activity Chart */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Weekly Activity
            </h2>
            <select
              className="input-field w-auto"
              value={selectedTimeframe}
              onChange={(e) => setSelectedTimeframe(e.target.value)}
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 90 days</option>
            </select>
          </div>
          
          {progressData && progressData.weeklyActivity && progressData.weeklyActivity.length > 0 ? (
            <div className="space-y-4">
              {/* Simple Bar Chart */}
              <div className="h-64 flex items-end space-x-2">
                {progressData.weeklyActivity.map((day, index) => {
                  const maxXP = Math.max(...progressData.weeklyActivity.map(d => d.totalXP));
                  const height = maxXP > 0 ? (day.totalXP / maxXP) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className={`bg-blue-500 rounded-t transition-all duration-300 w-full min-h-1 ${
                          day.totalXP > 0 ? 'bg-blue-500' : 'bg-gray-200'
                        }`}
                        style={{ height: `${Math.max(height, 4)}%` }}
                        title={`${day._id}: ${day.totalXP} XP, ${day.activities} activities`}
                      ></div>
                      <div className="text-xs text-gray-500 mt-1 transform rotate-45 origin-left">
                        {new Date(day._id).getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {progressData.weeklyActivity.reduce((sum, day) => sum + day.totalXP, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total XP Earned</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {progressData.weeklyActivity.reduce((sum, day) => sum + day.activities, 0)}
                  </div>
                  <div className="text-sm text-gray-500">Total Activities</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📊</div>
              <p className="text-gray-600 dark:text-gray-400">No activity data available</p>
            </div>
          )}
        </div>

        {/* Top Performers */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Top Performers
          </h2>
          
          {progressData && progressData.topPerformers && progressData.topPerformers.length > 0 ? (
            <div className="space-y-4">
              {progressData.topPerformers.map((student, index) => (
                <div key={student._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        #{index + 1}
                      </span>
                    </div>
                    <img
                      src={student.avatar?.url || '/default-avatar.png'}
                      alt={student.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {student.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        Level {Math.floor(student.xp / 100) + 1}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {student.xp} XP
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🏆</div>
              <p className="text-gray-600 dark:text-gray-400">No performance data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Student Activity Overview */}
      <div className="mt-8">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Student Activity Overview
          </h2>
          
          {students.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      XP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Submissions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Accuracy
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {students.map((student) => {
                    const daysSinceActive = calculateDaysSinceActive(student.userId.lastActive);
                    return (
                      <tr key={student._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <img
                              src={student.userId.avatar?.url || '/default-avatar.png'}
                              alt={student.userId.name}
                              className="w-10 h-10 rounded-full mr-3"
                            />
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {student.userId.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                Joined {new Date(student.joinedAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {student.userId.xp}
                          </div>
                          <div className="text-sm text-gray-500">
                            Level {Math.floor(student.userId.xp / 100) + 1}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {student.progress?.totalSubmissions || 0}
                          </div>
                          <div className="text-sm text-gray-500">
                            {student.progress?.acceptedSubmissions || 0} accepted
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {student.progress?.accuracy || 0}%
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.userId.lastActive ? 
                            `${daysSinceActive} day${daysSinceActive !== 1 ? 's' : ''} ago` : 
                            'Never'
                          }
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div
                              className={`w-3 h-3 rounded-full mr-2 ${getActivityColor(daysSinceActive)}`}
                              title={
                                daysSinceActive <= 1 ? 'Very Active' :
                                daysSinceActive <= 3 ? 'Active' :
                                daysSinceActive <= 7 ? 'Somewhat Active' : 'Inactive'
                              }
                            ></div>
                            <span className="text-sm">
                              {daysSinceActive <= 1 ? 'Very Active' :
                               daysSinceActive <= 3 ? 'Active' :
                               daysSinceActive <= 7 ? 'Somewhat Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">👥</div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No students yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Students will appear here once they join your batch.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Submission Statistics */}
      {progressData && progressData.overallStats && (
        <div className="mt-8">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Submission Statistics
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {progressData.overallStats.map((stat) => {
                const getStatColor = (verdict) => {
                  switch (verdict) {
                    case 'Accepted': return 'text-green-600 bg-green-100';
                    case 'Wrong Answer': return 'text-red-600 bg-red-100';
                    case 'Time Limit Exceeded': return 'text-yellow-600 bg-yellow-100';
                    default: return 'text-gray-600 bg-gray-100';
                  }
                };

                return (
                  <div key={stat._id} className={`p-4 rounded-lg ${getStatColor(stat._id)}`}>
                    <div className="text-2xl font-bold">{stat.count}</div>
                    <div className="text-sm font-medium">{stat._id}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchProgress;
