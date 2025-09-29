import React, { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import authApi from '../../api/authApi';

const GoogleAuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showSuccess, showError } = useNotification();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const handleGoogleAuthSuccess = async () => {
      try {
        console.log('🔄 GoogleAuthSuccess: Processing tokens...');
        
        // Get all search params as a regular object
        const params = {};
        for (const [key, value] of searchParams.entries()) {
          params[key] = value;
        }
        console.log('Search params:', params);

        const token = searchParams.get('token');
        const refreshToken = searchParams.get('refreshToken');
        const error = searchParams.get('error');

        // Check for error first
        if (error) {
          console.error('❌ OAuth error:', error);
          showError('Google authentication failed. Please try again.');
          navigate('/login', { replace: true });
          return;
        }

        if (!token || !refreshToken) {
          console.error('❌ Missing tokens:', { token: !!token, refreshToken: !!refreshToken });
          showError('Authentication tokens missing. Please try again.');
          navigate('/login', { replace: true });
          return;
        }

        // Process the authentication
        const result = await authApi.handleGoogleCallback(token, refreshToken);

        if (result.success) {
          // Login the user first
          await login(result.user, result.accessToken, result.refreshToken);
          
          showSuccess(`Welcome, ${result.user.name}! You have been signed in with Google.`);

          // Determine the correct dashboard URL based on user role
          let dashboardUrl = getDashboardByRole(result.user.role);
          
          // Check for stored return URL from OAuth flow
          let returnUrl;
          try {
            returnUrl = localStorage.getItem('oauth_return_url');
            if (returnUrl) {
              localStorage.removeItem('oauth_return_url');
              // Only use the return URL if it's not the login page itself
              if (returnUrl !== '/login' && returnUrl !== '/register') {
                dashboardUrl = returnUrl;
              }
            }
          } catch (e) {
            console.warn('Error accessing localStorage:', e);
          }

          console.log('✅ User role:', result.user.role);
          console.log('✅ Redirecting to dashboard:', dashboardUrl);
          
          // Use a small delay to ensure state updates are complete
          setTimeout(() => {
            navigate(dashboardUrl, { replace: true });
          }, 1000); // Increased delay to ensure proper state updates

        } else {
          throw new Error(result.message || 'Failed to process authentication');
        }
      } catch (error) {
        console.error('❌ Google OAuth error:', error);
        showError(error.message || 'Failed to complete Google authentication. Please try again.');
        
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 2000);
      }
    };

    handleGoogleAuthSuccess();
  }, [searchParams, navigate, login, showSuccess, showError]);

  // Updated to match your login page logic exactly
  const getDashboardByRole = (role) => {
    console.log('🔍 Determining dashboard for role:', role);
    
    switch (role) {
      case 'Admin':
      case 'Developer':
        return '/admin/dashboard';
      case 'Mentee':
        return '/mentee/dashboard';
      case 'Student':
        return '/student/dashboard';
      default:
        console.warn('⚠️ Unknown role, defaulting to /dashboard:', role);
        return '/dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-72 h-72 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-0 right-4 w-72 h-72 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 text-center">
          {/* Alpha Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-2xl animate-pulse">
                <span className="text-white font-bold text-3xl">α</span>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 rounded-2xl opacity-30 blur-md animate-pulse"></div>
            </div>
          </div>

          {/* Loading Animation */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/20 p-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-4">
              Welcome to Alpha Knowledge!
            </h2>
            <div className="space-y-3">
              <p className="text-gray-700 dark:text-gray-300 font-medium">
                🎉 Google authentication successful!
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                Setting up your dashboard...
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500 dark:text-gray-500">
                <div className="animate-bounce">⚡</div>
                <span>Redirecting to your personalized dashboard</span>
                <div className="animate-bounce animation-delay-1000">⚡</div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full animate-pulse" style={{
              animation: 'progress 2s ease-in-out infinite'
            }}></div>
          </div>
        </div>
      </div>

      {/* Add CSS for animations */}
      <style jsx>{`
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes progress {
          0% { width: 0%; }
          50% { width: 70%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default GoogleAuthSuccess;
