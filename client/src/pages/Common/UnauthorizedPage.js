import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const UnauthorizedPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleLogin = () => {
    navigate('/login', { state: { returnTo: window.location.pathname } });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleBasedSuggestions = () => {
    if (!user) {
      return [
        { href: '/login', text: '🔑 Login to Your Account', description: 'Access your personalized dashboard' },
        { href: '/register', text: '📝 Create New Account', description: 'Join our learning community' }
      ];
    }

    const roleLinks = {
      Student: [
        { href: '/problems', text: '🧩 Solve Problems', description: 'Practice coding challenges' },
        { href: '/courses', text: '📚 Browse Courses', description: 'Explore learning materials' },
        { href: '/progress', text: '📊 View Progress', description: 'Track your learning journey' }
      ],
      Mentee: [
        { href: '/mentee/dashboard', text: '🎓 Mentor Dashboard', description: 'Manage your student batches' },
        { href: '/mentee/batches', text: '👥 Your Batches', description: 'View and organize students' }
      ],
      Admin: [
        { href: '/admin/dashboard', text: '⚙️ Admin Dashboard', description: 'Platform administration' },
        { href: '/admin/users', text: '👤 User Management', description: 'Manage platform users' }
      ],
      Developer: [
        { href: '/admin/dashboard', text: '💻 Developer Dashboard', description: 'Technical administration' },
        { href: '/admin/analytics', text: '📈 Analytics', description: 'Platform insights' }
      ]
    };

    return roleLinks[user.role] || roleLinks.Student;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          {/* 401 Animation */}
          <div className="mb-8">
            <div className="text-9xl font-bold text-red-300 dark:text-red-600 mb-4 animate-pulse">
              401
            </div>
            <div className="text-4xl mb-4">🚫</div>
          </div>
          
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h2>
          
          {user ? (
            <div>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
                Sorry, <span className="font-semibold text-blue-600">{user.name}</span>! You don't have permission to access this page.
              </p>
              <div className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4 mb-8">
                <div className="flex items-center">
                  <span className="text-yellow-600 dark:text-yellow-400 mr-2">⚠️</span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Current Role: {user.role}
                    </p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      This page requires different permissions or a higher access level.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              You need to be logged in to access this page. Please sign in with an account that has the required permissions.
            </p>
          )}

          {/* Action Buttons */}
          <div className="space-y-4">
            {!user ? (
              <button
                onClick={handleLogin}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                🔑 Login to Continue
              </button>
            ) : (
              <button
                onClick={handleGoHome}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                🏠 Go to Dashboard
              </button>
            )}
            
            <button
              onClick={handleGoBack}
              className="w-full flex justify-center py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              ← Go Back
            </button>

            {user && (
              <button
                onClick={handleLogout}
                className="w-full flex justify-center py-3 px-4 border border-red-300 dark:border-red-600 rounded-md shadow-sm text-sm font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900 hover:bg-red-100 dark:hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                🚪 Logout & Login as Different User
              </button>
            )}
          </div>

          {/* Role-based Suggestions */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              {user ? 'What you can access:' : 'Get started with:'}
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {getRoleBasedSuggestions().map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  className="block p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="font-medium text-blue-600 dark:text-blue-400 mb-1">
                    {link.text}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {link.description}
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Contact Support */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                🆘 Need Higher Access?
              </h4>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                If you believe you should have access to this page, please contact your administrator or mentor.
              </p>
              <div className="flex flex-col space-y-2">
                <a
                  href="/contact"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  📧 Contact Administrator
                </a>
                <a
                  href="/help"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  ❓ View Help Documentation
                </a>
              </div>
            </div>
          </div>

          {/* Security Notice */}
          {user && (
            <div className="mt-6">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  🔒 <strong>Security Notice:</strong> Access attempts are logged for security purposes. 
                  If you're experiencing issues with permissions, please contact support.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
