import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { useTheme } from './contexts/ThemeContext';
import { useNotification } from './contexts/NotificationContext';

// Import the external Layout component
import Layout from './pages/Layout/Layout';

// Auth Pages
import URLCleaner from './pages/Auth/URLCleaner';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import VerifyOtpPage from './pages/Auth/VerifyOtpPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/Auth/ResetPasswordPage';
import AnnouncementsPage from './pages/AnnouncementsPage'
import GoogleAuthSuccess from './pages/Auth/GoogleAuthSuccess';

// User Pages
import ProfilePage from './pages/User/ProfilePage';
import DashboardPage from './pages/User/DashboardPage';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import UserManagement from './pages/Admin/UserManagement';
import CourseManagement from './pages/Admin/CourseManagement';
import SectionManagement from './pages/Admin/SectionManagement';
import SubSectionManagement from './pages/Admin/SubSectionManagement';
import ProblemManagement from './pages/Admin/ProblemManagement';
import EditorialManagement from './pages/Admin/EditorialManagement';
import AnnouncementManagement from './pages/Admin/AnnouncementManagement';
import AnalyticsPage from './pages/Admin/AnalyticsPage';

// Course Pages
import CourseListPage from './pages/Course/CourseListPage';
import CourseDetailPage from './pages/Course/CourseDetailPage';
import SectionPage from './pages/Course/SectionPage';
import SubSectionPage from './pages/Course/SubSectionPage';

// Problem Pages
import ProblemPage from './pages/Problem/ProblemPage';
import ProblemListPage from './pages/Problem/ProblemListPage';
import SubmissionHistoryPage from './pages/Problem/SubmissionHistoryPage';
import NotesPage from './pages/Problem/NotesPage';
import AllNotesPage from './pages/Problem/AllNotesPage';

// Mentee Pages
import MenteeDashboard from './pages/Mentee/MenteeDashboard';
import BatchManagement from './pages/Mentee/BatchManagement';
import BatchProgress from './pages/Mentee/BatchProgress';
import StudentTracking from './pages/Mentee/StudentTracking';

// Student Pages
import StudentDashboard from './pages/Student/StudentDashboard';
import JoinBatchPage from './pages/Student/JoinBatchPage';
import ProgressPage from './pages/Student/ProgressPage';
import LeaderboardPage from './pages/Student/LeaderboardPage';

// Common Pages
import HomePage from './pages/Common/HomePage';
import NotFoundPage from './pages/Common/NotFoundPage';
import UnauthorizedPage from './pages/Common/UnauthorizedPage';

// Enhanced Single Notification Toast Component - DYNAMIC WIDTH VERSION
const NotificationToast = () => {
  const { notifications, removeNotification } = useNotification();

  // Auto-remove notifications after delay
  useEffect(() => {
    notifications.forEach((notification) => {
      if (!notification.persistent) {
        const timer = setTimeout(() => {
          removeNotification(notification.id);
        }, notification.duration || 5000);
        
        return () => clearTimeout(timer);
      }
    });
  }, [notifications, removeNotification]);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-3 pointer-events-none">
      {notifications.map((notification, index) => {
        // Calculate width based on message length
        const messageLength = (notification.title || notification.message).length;
        const dynamicWidth = Math.min(Math.max(320, messageLength * 8 + 100), 600);
        
        return (
          <div
            key={notification.id}
            className={`bg-white dark:bg-gray-800 shadow-xl rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 transform transition-all duration-500 ease-in-out ${
              notification.type === 'success' ? 'border-l-4 border-green-500' :
              notification.type === 'error' ? 'border-l-4 border-red-500' :
              notification.type === 'warning' ? 'border-l-4 border-yellow-500' :
              'border-l-4 border-purple-500'
            }`}
            style={{
              animation: `slideInFromRight 0.5s ease-out ${index * 0.1}s both`,
              width: `${dynamicWidth}px`,
              maxWidth: '90vw' // Responsive on mobile
            }}
          >
            <div className="p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  {notification.type === 'success' && (
                    <div className="w-6 h-6 text-green-500 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {notification.type === 'error' && (
                    <div className="w-6 h-6 text-red-500 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {notification.type === 'warning' && (
                    <div className="w-6 h-6 text-yellow-500 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  {notification.type === 'info' && (
                    <div className="w-6 h-6 text-purple-500 flex items-center justify-center">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white break-words">
                    {notification.title || notification.message}
                  </p>
                  {notification.title && notification.message && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 break-words">
                      {notification.message}
                    </p>
                  )}
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                  <button
                    onClick={() => removeNotification(notification.id)}
                    className="rounded-md inline-flex text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200"
                    title="Dismiss notification"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              
              {/* Progress bar for auto-dismiss */}
              {!notification.persistent && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1">
                    <div 
                      className={`h-1 rounded-full ${
                        notification.type === 'success' ? 'bg-green-500' :
                        notification.type === 'error' ? 'bg-red-500' :
                        notification.type === 'warning' ? 'bg-yellow-500' :
                        'bg-purple-500'
                      }`}
                      style={{
                        width: '100%',
                        animation: `progressBar ${notification.duration || 5000}ms linear forwards`
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};


// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [], requireAuth = true }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  console.log('🔒 ProtectedRoute: Checking access', { 
    user: user?.email, 
    role: user?.role, 
    allowedRoles, 
    requireAuth, 
    loading 
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (requireAuth && !user) {
    console.log('🔒 ProtectedRoute: Redirecting to login - no user');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && (!user || !allowedRoles.includes(user.role))) {
    console.log('🔒 ProtectedRoute: Redirecting to unauthorized - role mismatch');
    return <Navigate to="/unauthorized" replace />;
  }

  console.log('🔒 ProtectedRoute: Access granted');
  return children;
};

// Loading Component - Updated with Alpha Knowledge branding
const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <span className="text-white font-bold text-2xl">α</span>
        </div>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Loading Alpha Knowledge...
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Please wait while we set up your learning environment
        </p>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  const { loading: authLoading } = useAuth();
  const { theme } = useTheme();

  console.log('🚀 App: Starting with authLoading =', authLoading);

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Disable other toast libraries globally
  useEffect(() => {
    // Disable react-hot-toast if it exists
    if (window.toast) {
      window.toast = () => {};
    }
    
    // Disable any other global toast methods
    if (window.showToast) {
      window.showToast = () => {};
    }
  }, []);

  if (authLoading) {
    console.log('🚀 App: Showing loading screen');
    return <LoadingScreen />;
  }

  console.log('🚀 App: Rendering routes');

  return (
    <>
      <Routes>
        <Route 
    path="/auth/google/success" 
    element={
      <URLCleaner>
        <GoogleAuthSuccess />
      </URLCleaner>
    } 
  />
  <Route 
    path="/auth/google/success/*" 
    element={
      <URLCleaner>
        <GoogleAuthSuccess />
      </URLCleaner>
    } 
  />
        
        {/* Public Routes */}
        <Route 
          path="/" 
          element={
            <Layout>
              <HomePage />
            </Layout>
          } 
        />
        
        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* User Routes */}
        <Route path="/user/batch/join/:token" element={<JoinBatchPage />} />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Layout>
                <ProfilePage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Course Routes */}
        <Route 
          path="/courses" 
          element={
            <Layout>
              <CourseListPage />
            </Layout>
          } 
        />
        
        <Route 
          path="/courses/:courseId" 
          element={
            <Layout>
              <CourseDetailPage />
            </Layout>
          } 
        />
        
        <Route 
          path="/courses/:courseId/sections/:sectionId" 
          element={
            <ProtectedRoute>
              <Layout>
                <SectionPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/courses/:courseId/sections/:sectionId/subsections/:subSectionId" 
          element={
            <ProtectedRoute>
              <Layout>
                <SubSectionPage />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Problem Routes */}
        <Route 
          path="/problems" 
          element={
            <Layout>
              <ProblemListPage />
            </Layout>
          } 
        />
        
        <Route 
          path="/problems/:problemId" 
          element={
            <ProtectedRoute>
              <ProblemPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/problems/:problemId/notes" 
          element={
            <ProtectedRoute>
              <Layout>
                <NotesPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/submissions" 
          element={
            <ProtectedRoute>
              <Layout>
                <SubmissionHistoryPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/notes" 
          element={
            <ProtectedRoute>
              <Layout>
                <AllNotesPage />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Student Routes */}
        <Route 
          path="/student/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['Student']}>
              <Layout>
                <StudentDashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/progress" 
          element={
            <ProtectedRoute>
              <Layout>
                <ProgressPage />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/leaderboard" 
          element={
            <Layout>
              <LeaderboardPage />
            </Layout>
          } 
        />
        
        <Route 
          path="/batch/join/:joinToken" 
          element={<JoinBatchPage />} 
        />

        {/* Mentee Routes */}
        <Route 
          path="/mentee/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <Layout>
                <MenteeDashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mentee/batches" 
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <Layout>
                <BatchManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mentee/batches/:batchId" 
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <Layout>
                <BatchManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mentee/batches/:batchId/progress" 
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <Layout>
                <BatchProgress />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mentee/students" 
          element={
            <ProtectedRoute allowedRoles={['Mentee']}>
              <Layout>
                <StudentTracking />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Admin Routes */}
        <Route 
          path="/admin/sections/:sectionId/problems"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <ProblemManagement />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/users" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <UserManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/courses" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <CourseManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/courses/:courseId/sections" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <SectionManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/courses/:courseId/sections/:sectionId/subsections" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <SubSectionManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/courses/:courseId/sections/:sectionId/subsections/:subsectionId/problems" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <ProblemManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/problems/:problemId/editorial" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <EditorialManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/announcements" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <AnnouncementManagement />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/announcements" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer','Student','Mentee']}>
              <Layout>
                <AnnouncementsPage/>
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/analytics" 
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Developer']}>
              <Layout>
                <AnalyticsPage />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Error Pages */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* SINGLE NOTIFICATION SYSTEM - This is the ONLY toast component */}
      <NotificationToast />
    </>
  );
};

export default App;
