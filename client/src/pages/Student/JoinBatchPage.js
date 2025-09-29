import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import batchApi from '../../api/batchApi';

const JoinBatchPage = () => {
  const { token } = useParams();
  const joinToken=token;
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [batchInfo, setBatchInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [alreadyJoined, setAlreadyJoined] = useState(false);

  useEffect(() => {
    if (joinToken) {
      fetchBatchInfo();
    }
  }, [joinToken]);

  const fetchBatchInfo = async () => {
    setLoading(true);
    try {
      const response = await batchApi.getBatchInfo(joinToken);
      
      if (response.success) {
        setBatchInfo(response.data.batch);
        setAlreadyJoined(response.data.alreadyJoined || false);
      }
    } catch (error) {
      if (error.message.includes('already joined')) {
        setAlreadyJoined(true);
        showWarning('You have already joined this batch');
      } else {
        showError(error.message || 'Invalid or expired join link');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleJoinBatch = async () => {
    if (!user) {
      showWarning('Please log in to join the batch');
      navigate('/login', { state: { returnTo: `/batch/join/${joinToken}` } });
      return;
    }

    setJoining(true);
    try {
      const response = await batchApi.joinBatch(joinToken);
      
      if (response.success) {
        showSuccess(`Successfully joined "${batchInfo.name}"!`);
        navigate('/student/dashboard');
      }
    } catch (error) {
      showError(error.message || 'Failed to join batch');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-64 mb-4"></div>
          <div className="h-4 bg-gray-300 rounded w-48"></div>
        </div>
      </div>
    );
  }

  if (!batchInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Invalid Join Link
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            This batch invitation link is invalid or has expired.
          </p>
          <a href="/" className="btn-primary">
            Go to Homepage
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-6 text-white">
            <div className="text-center">
              <div className="text-4xl mb-2">🎓</div>
              <h1 className="text-2xl font-bold">You're Invited!</h1>
              <p className="text-blue-100 mt-2">
                Join a learning batch to accelerate your coding journey
              </p>
            </div>
          </div>

          {/* Batch Details */}
          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {batchInfo.name}
              </h2>
              {batchInfo.description && (
                <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
                  {batchInfo.description}
                </p>
              )}
            </div>

            {/* Batch Stats */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {batchInfo.students?.length || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Students Enrolled</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {batchInfo.courses?.length || 0}
                </div>
                <div className="text-gray-600 dark:text-gray-400">Courses Available</div>
              </div>
            </div>

            {/* Mentor Info */}
            <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg mb-8">
              <div className="flex items-center space-x-4">
                <img
                  src={batchInfo.menteeId?.avatar?.url || '/default-avatar.png'}
                  alt={batchInfo.menteeId?.name}
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                    {batchInfo.menteeId?.name}
                  </h3>
                  <p className="text-blue-700 dark:text-blue-200">
                    Your Mentor
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
                    Ready to guide you on your learning journey
                  </p>
                </div>
              </div>
            </div>

            {/* What You'll Get */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                What you'll get:
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mr-3">✅</span>
                  Personalized mentorship and guidance
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mr-3">✅</span>
                  Access to structured learning materials
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mr-3">✅</span>
                  Progress tracking and feedback
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mr-3">✅</span>
                  Collaborative learning with peers
                </li>
                <li className="flex items-center text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mr-3">✅</span>
                  Regular progress updates and insights
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="text-center">
              {!user ? (
                <div className="space-y-4">
                  <p className="text-gray-600 dark:text-gray-400">
                    You need to be logged in to join this batch
                  </p>
                  <div className="flex justify-center space-x-4">
                    <a
                      href={`/login?returnTo=${encodeURIComponent(`/batch/join/${joinToken}`)}`}
                      className="btn-primary"
                    >
                      Log In to Join
                    </a>
                    <a
                      href={`/register?returnTo=${encodeURIComponent(`/batch/join/${joinToken}`)}`}
                      className="btn-secondary"
                    >
                      Create Account
                    </a>
                  </div>
                </div>
              ) : alreadyJoined ? (
                <div className="space-y-4">
                  <div className="text-green-600 text-lg font-medium">
                    ✅ You're already part of this batch!
                  </div>
                  <a href="/student/dashboard" className="btn-primary">
                    Go to Dashboard
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {batchInfo.settings?.requireApproval && (
                    <div className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4 mb-4">
                      <div className="flex items-center">
                        <span className="text-yellow-600 dark:text-yellow-400 mr-2">⚠️</span>
                        <span className="text-yellow-800 dark:text-yellow-200 text-sm">
                          Your request will need approval from the mentor before you can access the batch.
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleJoinBatch}
                    disabled={joining}
                    className="btn-primary w-full py-3 text-lg"
                  >
                    {joining ? (
                      <div className="flex items-center justify-center">
                        <div className="loading-spinner mr-2"></div>
                        Joining...
                      </div>
                    ) : (
                      `Join "${batchInfo.name}"`
                    )}
                  </button>

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    By joining, you agree to participate actively and follow the batch guidelines.
                  </p>
                </div>
              )}
            </div>

            {/* Batch Info */}
            <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500 dark:text-gray-400">
                <div>
                  <span className="font-medium">Batch Capacity:</span> {batchInfo.maxStudents} students
                </div>
                <div>
                  <span className="font-medium">Created:</span> {new Date(batchInfo.createdAt).toLocaleDateString()}
                </div>
                {batchInfo.expiresAt && (
                  <div>
                    <span className="font-medium">Expires:</span> {new Date(batchInfo.expiresAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Security Note */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            🔒 This is a secure invitation link. Only share with trusted individuals.
          </p>
        </div>
      </div>
    </div>
  );
};

export default JoinBatchPage;
