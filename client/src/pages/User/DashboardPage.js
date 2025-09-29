import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();

  const getRoleSpecificContent = () => {
    switch (user?.role) {
      case 'Admin':
      case 'Developer':
        return (
          <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 mb-2">
              Admin/Developer Dashboard
            </h3>
            <p className="text-blue-700 dark:text-blue-200">
              Access admin panel to manage users, courses, and platform settings.
            </p>
            <a href="/admin/dashboard" className="btn-primary mt-3 inline-block">
              Go to Admin Panel
            </a>
          </div>
        );
      case 'Mentee':
        return (
          <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-green-900 dark:text-green-100 mb-2">
              Mentee Dashboard
            </h3>
            <p className="text-green-700 dark:text-green-200">
              Manage your batches and track student progress.
            </p>
            <a href="/mentee/dashboard" className="btn-primary mt-3 inline-block">
              Go to Mentee Panel
            </a>
          </div>
        );
      case 'Student':
      default:
        return (
          <div className="bg-purple-50 dark:bg-purple-900 p-4 rounded-lg">
            <h3 className="text-lg font-medium text-purple-900 dark:text-purple-100 mb-2">
              Student Dashboard
            </h3>
            <p className="text-purple-700 dark:text-purple-200">
              Continue your learning journey with courses and problem solving.
            </p>
            <div className="mt-3 space-x-2">
              <a href="/courses" className="btn-primary">
                Browse Courses
              </a>
              <a href="/problems" className="btn-secondary">
                Solve Problems
              </a>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Here's what's happening with your learning journey.
        </p>
      </div>

      {/* Role-specific content */}
      <div className="mb-8">
        {getRoleSpecificContent()}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">{user?.xp || 0}</div>
          <div className="text-gray-600 dark:text-gray-400">Total XP</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">{user?.problemsSolved || 0}</div>
          <div className="text-gray-600 dark:text-gray-400">Problems Solved</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-600">{user?.currentStreak || 0}</div>
          <div className="text-gray-600 dark:text-gray-400">Day Streak</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-purple-600">{user?.accuracy || 0}%</div>
          <div className="text-gray-600 dark:text-gray-400">Accuracy</div>
        </div>
      </div>

      {/* Recent Activity placeholder */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Recent Activity
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Your recent activity will appear here once you start solving problems and taking courses.
        </p>
      </div>
    </div>
  );
};

export default DashboardPage;
