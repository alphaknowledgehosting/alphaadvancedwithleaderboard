import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          {/* 404 Animation */}
          <div className="mb-8">
            <div className="text-9xl font-bold text-gray-300 dark:text-gray-600 mb-4 animate-bounce">
              404
            </div>
            <div className="text-4xl mb-4">🤖</div>
          </div>
          
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
            Page Not Found
          </h2>
          
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Oops! The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
          </p>

          {/* Action Buttons */}
          <div className="space-y-4">
            <button
              onClick={handleGoHome}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              🏠 Go to Homepage
            </button>
            
            <button
              onClick={handleGoBack}
              className="w-full flex justify-center py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              ← Go Back
            </button>
          </div>

          {/* Quick Links */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Maybe you were looking for:
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <a
                href="/problems"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                🧩 Browse Problems
              </a>
              <a
                href="/courses"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                📚 View Courses
              </a>
              <a
                href="/leaderboard"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                🏆 Leaderboard
              </a>
              <a
                href="/progress"
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                📊 Your Progress
              </a>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                💡 Need Help?
              </h4>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                If you believe this is an error, please contact our support team.
              </p>
              <a
                href="/contact"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                Contact Support →
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Fun Facts */}
      <div className="mt-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              🎯 Fun Fact
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              The HTTP 404 error was named after room 404 at CERN, where the web was invented. 
              The room contained the original web servers!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
