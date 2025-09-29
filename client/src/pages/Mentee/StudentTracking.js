import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import menteeApi from '../../api/menteeApi';
import xpApi from '../../api/xpApi';

const StudentTracking = () => {
  const [searchParams] = useSearchParams();
  const batchFilter = searchParams.get('batch');
  const { showError } = useNotification();
  
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(batchFilter || '');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedBatch) {
      fetchBatchStudents();
    } else {
      setStudents([]);
      setSelectedStudent(null);
      setStudentDetails(null);
    }
  }, [selectedBatch]);

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentDetails();
    }
  }, [selectedStudent]);

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const response = await menteeApi.getBatches();
      if (response.success) {
        setBatches(response.data.batches);
        if (batchFilter) {
          setSelectedBatch(batchFilter);
        }
      }
    } catch (error) {
      showError('Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  };

  const fetchBatchStudents = async () => {
    try {
      const response = await menteeApi.getBatchStudents(selectedBatch);
      if (response.success) {
        setStudents(response.data.batch.students);
      }
    } catch (error) {
      showError('Failed to fetch students');
    }
  };

  const fetchStudentDetails = async () => {
    setDetailsLoading(true);
    try {
      const [xpHistoryResponse, xpStatsResponse] = await Promise.all([
        xpApi.getXPHistory({ userId: selectedStudent.userId._id, limit: 20 }),
        xpApi.getXPStats({ userId: selectedStudent.userId._id })
      ]);

      const details = {
        xpHistory: xpHistoryResponse.success ? xpHistoryResponse.data.xpLogs : [],
        xpStats: xpStatsResponse.success ? xpStatsResponse.data : null,
        ...selectedStudent
      };

      setStudentDetails(details);
    } catch (error) {
      showError('Failed to fetch student details');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to remove ${studentName} from this batch?`)) {
      return;
    }

    try {
      const response = await menteeApi.removeStudent(selectedBatch, studentId);
      if (response.success) {
        fetchBatchStudents();
        if (selectedStudent && selectedStudent.userId._id === studentId) {
          setSelectedStudent(null);
          setStudentDetails(null);
        }
      }
    } catch (error) {
      showError('Failed to remove student');
    }
  };

  const calculateDaysSinceActive = (lastActive) => {
    if (!lastActive) return 999;
    return Math.floor((new Date() - new Date(lastActive)) / (1000 * 60 * 60 * 24));
  };

  const getActivityStatus = (days) => {
    if (days <= 1) return { color: 'text-green-600', status: 'Very Active' };
    if (days <= 3) return { color: 'text-yellow-600', status: 'Active' };
    if (days <= 7) return { color: 'text-orange-600', status: 'Somewhat Active' };
    return { color: 'text-red-600', status: 'Inactive' };
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="grid grid-cols-3 gap-6">
            <div className="h-96 bg-gray-300 rounded"></div>
            <div className="col-span-2 h-96 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Student Tracking
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Monitor individual student progress and engagement across your batches
        </p>
      </div>

      {/* Batch Selector */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Batch
        </label>
        <select
          className="input-field max-w-md"
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
        >
          <option value="">Choose a batch...</option>
          {batches.map((batch) => (
            <option key={batch._id} value={batch._id}>
              {batch.name} ({batch.students?.length || 0} students)
            </option>
          ))}
        </select>
      </div>

      {selectedBatch ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Students List */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Students ({students.length})
            </h2>
            
            {students.length > 0 ? (
              <div className="space-y-3">
                {students.map((student) => {
                  const daysSinceActive = calculateDaysSinceActive(student.userId.lastActive);
                  const activityStatus = getActivityStatus(daysSinceActive);
                  const isSelected = selectedStudent && selectedStudent.userId._id === student.userId._id;

                  return (
                    <div
                      key={student.userId._id}
                      className={`p-4 rounded-lg cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-blue-50 dark:bg-blue-900 border-2 border-blue-500' 
                          : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`}
                      onClick={() => setSelectedStudent(student)}
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={student.userId.avatar?.url || '/default-avatar.png'}
                          alt={student.userId.name}
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {student.userId.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {student.userId.xp} XP • Level {Math.floor(student.userId.xp / 100) + 1}
                          </div>
                          <div className={`text-xs ${activityStatus.color}`}>
                            {activityStatus.status}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">👥</div>
                <p className="text-gray-600 dark:text-gray-400">
                  No students in this batch yet
                </p>
              </div>
            )}
          </div>

          {/* Student Details */}
          <div className="lg:col-span-2">
            {selectedStudent ? (
              <div className="space-y-6">
                {/* Student Header */}
                <div className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img
                        src={selectedStudent.userId.avatar?.url || '/default-avatar.png'}
                        alt={selectedStudent.userId.name}
                        className="w-16 h-16 rounded-full"
                      />
                      <div>
                        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                          {selectedStudent.userId.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {selectedStudent.userId.email}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-sm">
                          <span className="text-blue-600">{selectedStudent.userId.xp} XP</span>
                          <span className="text-green-600">
                            Level {Math.floor(selectedStudent.userId.xp / 100) + 1}
                          </span>
                          <span className="text-gray-500">
                            Joined {new Date(selectedStudent.joinedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveStudent(selectedStudent.userId._id, selectedStudent.userId.name)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove from Batch
                    </button>
                  </div>
                </div>

                {detailsLoading ? (
                  <div className="card">
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                    </div>
                  </div>
                ) : studentDetails ? (
                  <>
                    {/* Progress Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="card text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {selectedStudent.progress?.totalSubmissions || 0}
                        </div>
                        <div className="text-gray-600 dark:text-gray-400">Total Submissions</div>
                      </div>
                      <div className="card text-center">
                        <div className="text-3xl font-bold text-green-600">
                          {selectedStudent.progress?.acceptedSubmissions || 0}
                        </div>
                        <div className="text-gray-600 dark:text-gray-400">Problems Solved</div>
                      </div>
                      <div className="card text-center">
                        <div className="text-3xl font-bold text-purple-600">
                          {selectedStudent.progress?.accuracy || 0}%
                        </div>
                        <div className="text-gray-600 dark:text-gray-400">Accuracy</div>
                      </div>
                    </div>

                    {/* Recent XP Activity */}
                    <div className="card">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Recent Activity
                      </h4>
                      
                      {studentDetails.xpHistory && studentDetails.xpHistory.length > 0 ? (
                        <div className="space-y-3">
                          {studentDetails.xpHistory.slice(0, 10).map((log) => (
                            <div key={log._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                              <div className="flex items-center space-x-3">
                                <span className="text-lg">
                                  {log.type === 'problem_solved' ? '✅' : 
                                   log.type === 'hint_used' ? '💡' : 
                                   log.type === 'bonus' ? '🎁' : '📊'}
                                </span>
                                <div>
                                  <div className="font-medium text-gray-900 dark:text-white">
                                    {log.description}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {new Date(log.createdAt).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                              <div className={`px-2 py-1 rounded text-sm font-medium ${
                                log.delta > 0 ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                              }`}>
                                {log.delta > 0 ? '+' : ''}{log.delta} XP
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <div className="text-4xl mb-4">📊</div>
                          <p className="text-gray-600 dark:text-gray-400">
                            No recent activity
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Performance Insights */}
                    <div className="card">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Performance Insights
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                            Strengths
                          </h5>
                          <div className="space-y-2">
                            {selectedStudent.progress?.accuracy > 80 && (
                              <div className="flex items-center text-green-600 text-sm">
                                <span className="mr-2">✅</span>
                                High accuracy rate
                              </div>
                            )}
                            {selectedStudent.userId.xp > 500 && (
                              <div className="flex items-center text-green-600 text-sm">
                                <span className="mr-2">🏆</span>
                                Consistent XP earner
                              </div>
                            )}
                            {calculateDaysSinceActive(selectedStudent.userId.lastActive) <= 3 && (
                              <div className="flex items-center text-green-600 text-sm">
                                <span className="mr-2">🔥</span>
                                Very active learner
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                            Areas for Improvement
                          </h5>
                          <div className="space-y-2">
                            {selectedStudent.progress?.accuracy < 50 && (
                              <div className="flex items-center text-orange-600 text-sm">
                                <span className="mr-2">⚠️</span>
                                Low accuracy - needs practice
                              </div>
                            )}
                            {calculateDaysSinceActive(selectedStudent.userId.lastActive) > 7 && (
                              <div className="flex items-center text-red-600 text-sm">
                                <span className="mr-2">😴</span>
                                Inactive - needs motivation
                              </div>
                            )}
                            {(selectedStudent.progress?.totalSubmissions || 0) < 5 && (
                              <div className="flex items-center text-orange-600 text-sm">
                                <span className="mr-2">📝</span>
                                Few submissions - encourage practice
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            ) : (
              <div className="card">
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">👈</div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Select a Student
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose a student from the list to view their detailed progress and insights.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎓</div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
              Select a Batch
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Choose a batch from the dropdown above to view and track your students.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTracking;
