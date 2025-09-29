import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import menteeApi from '../../api/menteeApi';

const MenteeDashboard = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBatches: 0,
    totalStudents: 0,
    activeStudents: 0,
    avgProgress: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await menteeApi.getBatches();
      
      if (response.success) {
        const batchData = response.data.batches;
        setBatches(batchData);
        
        // Calculate statistics
        const totalBatches = batchData.length;
        const totalStudents = batchData.reduce((sum, batch) => sum + batch.students.length, 0);
        const activeStudents = batchData.reduce((sum, batch) => 
          sum + batch.students.filter(student => student.isActive).length, 0
        );
        
        setStats({
          totalBatches,
          totalStudents,
          activeStudents,
          avgProgress: totalStudents > 0 ? (activeStudents / totalStudents * 100).toFixed(1) : 0
        });
      }
    } catch (error) {
      showError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Mentor Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Welcome back, {user?.name}! Manage your student batches and track progress.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">{stats.totalBatches}</div>
          <div className="text-gray-600 dark:text-gray-400">Total Batches</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">{stats.totalStudents}</div>
          <div className="text-gray-600 dark:text-gray-400">Total Students</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">{stats.activeStudents}</div>
          <div className="text-gray-600 dark:text-gray-400">Active Students</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">{stats.avgProgress}%</div>
          <div className="text-gray-600 dark:text-gray-400">Engagement Rate</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <a
          href="/mentee/batches/create"
          className="card hover:shadow-lg transition-shadow text-center p-6"
        >
          <div className="text-4xl mb-4">➕</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Create New Batch
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Start a new student batch and invite learners
          </p>
        </a>
        
        <a
          href="/mentee/students"
          className="card hover:shadow-lg transition-shadow text-center p-6"
        >
          <div className="text-4xl mb-4">👥</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Track Students
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor individual student progress across batches
          </p>
        </a>
        
        <a
          href="/mentee/analytics"
          className="card hover:shadow-lg transition-shadow text-center p-6"
        >
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            View Analytics
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Analyze batch performance and learning trends
          </p>
        </a>
      </div>

      {/* Recent Batches */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Your Batches
          </h2>
          <a href="/mentee/batches" className="btn-primary">
            Manage All Batches
          </a>
        </div>

        {batches.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">🎓</div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
              No batches yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first batch to start mentoring students.
            </p>
            <a href="/mentee/batches/create" className="btn-primary">
              Create Your First Batch
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {batches.slice(0, 6).map((batch) => (
              <div key={batch._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {batch.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {batch.description || 'No description'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    batch.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {batch.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {batch.students?.length || 0}
                    </div>
                    <div className="text-xs text-gray-500">Students</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {batch.courses?.length || 0}
                    </div>
                    <div className="text-xs text-gray-500">Courses</div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <a
                    href={`/mentee/batches/${batch._id}`}
                    className="btn-secondary flex-1 text-center"
                  >
                    View Details
                  </a>
                  <a
                    href={`/mentee/batches/${batch._id}/progress`}
                    className="btn-primary flex-1 text-center"
                  >
                    Track Progress
                  </a>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-xs text-gray-500">
                    Created {new Date(batch.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Recent Activity
        </h2>
        
        <div className="space-y-4">
          {batches.slice(0, 3).map((batch) => (
            <div key={batch._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {batch.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {batch.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {batch.students?.length || 0} students • Updated {new Date(batch.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <a
                href={`/mentee/batches/${batch._id}`}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View →
              </a>
            </div>
          ))}
          
          {batches.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📝</div>
              <p className="text-gray-600 dark:text-gray-400">
                No recent activity. Create a batch to get started!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenteeDashboard;
