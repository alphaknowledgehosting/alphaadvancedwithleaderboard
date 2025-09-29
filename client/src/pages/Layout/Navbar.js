import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import announcementApi from '../../api/announcementApi';
import { AiTwotoneNotification } from "react-icons/ai";


const Navbar = ({ onMenuClick, showMenuButton = true, sidebarOpen = false }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showSuccess } = useNotification();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);


  // Enhanced scroll effect for modern floating navbar
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 20);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  useEffect(() => {
    if (user && isAuthenticated) {
      fetchUnreadCount();
    } else {
      setUnreadCount(0);
    }
  }, [user, isAuthenticated]);


  const fetchUnreadCount = async () => {
    try {
      if (!user || !isAuthenticated) {
        setUnreadCount(0);
        return;
      }

      const response = await announcementApi.getUnreadCount();
      if (response && response.success) {
        setUnreadCount(response.data.unreadCount || 0);
      } else {
        setUnreadCount(0);
      }
    } catch (error) {
      console.warn('Navbar: Failed to fetch unread count:', error.message);
      setUnreadCount(0);
    }
  };


  const handleLogout = async () => {
    try {
      setUnreadCount(0);
      setDropdownOpen(false);
      await logout();
      showSuccess('Successfully logged out!');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };


  const getDashboardByRole = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
      case 'developer':
        return '/admin/dashboard';
      case 'mentee':
        return '/mentee/dashboard';
      case 'student':
        return '/student/dashboard';
      default:
        return '/dashboard';
    }
  };


  // Clear dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setDropdownOpen(false);
    };

    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [dropdownOpen]);


  return (
    <>
      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>
      
      {/* Modern Floating Navbar - Fixed positioning with sidebar awareness */}
      <nav className={`fixed top-0 left-0 right-0 transition-all duration-500 ease-in-out ${
        // Z-index management: behind sidebar when open, on top when closed
        sidebarOpen ? 'z-30' : 'z-50'
      } ${
        scrolled
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-2xl border-b border-white/10 dark:border-gray-700/30'
          : 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg shadow-lg border-b border-gray-200/50 dark:border-gray-700/50'
      }`}>
        {/* Full width container - no max-width constraint */}
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              {/* Enhanced Menu Button */}
              {showMenuButton && (
                <button
                  onClick={onMenuClick}
                  className={`group relative p-3 rounded-xl transition-all duration-300 transform hover:scale-110 ${
                    sidebarOpen 
                      ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 shadow-lg' 
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-gray-800/70'
                  }`}
                  aria-label="Toggle sidebar"
                  title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
                >
                  <div className="relative">
                    {sidebarOpen ? (
                      <svg className="h-6 w-6 transition-transform duration-300 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <svg className="h-6 w-6 transition-transform duration-300 group-hover:rotate-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    )}
                  </div>
                  
                  {/* Hover effect background */}
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                </button>
              )}
              
              {/* Enhanced Logo with your image - no rounded container */}
<a 
  href="/" 
  className="group flex items-center space-x-3 hover:opacity-90 transition-all duration-300 transform hover:scale-[1.02] animate-fade-in-left"
  title="Go to home page"
>
  <div className="flex items-center justify-center">
    <img 
      src="/logo.png" 
      alt="Alpha Knowledge Logo" 
      className="w-[55px] h-[55px] object-contain transition-all duration-300 group-hover:scale-110 animate-pulse-subtle drop-shadow-lg group-hover:drop-shadow-xl" 
    />
  </div>
  
  <div className="hidden sm:block">
    <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent group-hover:from-purple-700 group-hover:via-blue-700 group-hover:to-cyan-700 transition-all duration-300 animate-text-shimmer">
      Alpha Knowledge
    </h1>
    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300">
      By Akash
    </div>
  </div>
</a>

            </div>

            <div className="flex items-center space-x-2">
              {/* Enhanced Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="group relative p-3 rounded-xl text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100/70 dark:hover:bg-gray-800/70 transition-all duration-300 transform hover:scale-110 hover:rotate-12"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                aria-label="Toggle theme"
              >
                <div className="relative z-10">
                  {theme === 'dark' ? (
                    <svg className="h-5 w-5 transition-all duration-500 group-hover:drop-shadow-lg animate-spin-slow" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 transition-all duration-500 group-hover:drop-shadow-lg animate-bounce-subtle" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  )}
                </div>
                
                {/* Hover effect background */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-0"></div>
              </button>

              {/* Enhanced Notifications */}
              {user && isAuthenticated && (
                <div className="relative group">
                  <a
                    href="/announcements"
                    className="relative p-3 rounded-xl text-gray-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-300 transform hover:scale-110 block animate-bounce-subtle"
                    title=""
                  >
                    <AiTwotoneNotification className="h-5 w-5 transition-all duration-300" />
                    
                    {/* Enhanced notification badge with animations */}
                    {unreadCount > 0 && (
                      <>
                        {/* Main badge */}
                        <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold shadow-lg border-2 border-white dark:border-gray-900 z-20 animate-pulse">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                        
                        {/* Multiple pulsing rings */}
                        <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-400 rounded-full animate-ping opacity-30"></span>
                        <span className="absolute -top-2 -right-2 w-8 h-8 bg-red-300 rounded-full animate-pulse opacity-20"></span>
                        <span className="absolute -top-3 -right-3 w-10 h-10 bg-red-200 rounded-full animate-ping opacity-10" style={{ animationDelay: '0.5s' }}></span>
                      </>
                    )}
                  </a>

                  {/* Enhanced Tooltip */}
                  <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 px-3 py-2 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-[60] border border-gray-700 dark:border-gray-600 animate-fade-in-up">
                    {unreadCount > 0 ? `${unreadCount} unread notifications` : 'No new notifications'}
                    
                    {/* Tooltip arrow pointing up */}
                    <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-900 dark:border-b-gray-700"></div>
                  </div>
                </div>
              )}

              {/* Enhanced User Menu */}
              {user && isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDropdownOpen(!dropdownOpen);
                    }}
                    className="group flex items-center space-x-3 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 p-2 hover:bg-gray-100/70 dark:hover:bg-gray-800/70 transition-all duration-300 transform hover:scale-105"
                  >
                    <div className="relative">
                      <img
                        className="h-9 w-9 rounded-full object-cover border-2 border-purple-200 dark:border-purple-600 shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:border-purple-300 dark:group-hover:border-purple-500 animate-fade-in"
                        src={user.avatar?.url || '/default-avatar.png'}
                        alt={user.name}
                      />
                      {/* Online indicator with pulse */}
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full shadow-sm animate-pulse"></div>
                    </div>
                    {/* Full name display - no truncation */}
                    <span className="hidden lg:block text-gray-700 dark:text-gray-200 font-medium group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-300 whitespace-nowrap animate-fade-in-right">
                      {user.name}
                    </span>
                    {/* Show first name only on smaller screens */}
                    <span className="hidden md:block lg:hidden text-gray-700 dark:text-gray-200 font-medium group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-300">
                      {user.name?.split(' ')[0]}
                    </span>
                    <svg className={`h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-all duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {/* Enhanced Dropdown Menu with animations */}
                  {dropdownOpen && (
                    <div className="origin-top-right absolute right-0 mt-3 w-72 rounded-2xl shadow-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 z-50 border border-gray-200/50 dark:border-gray-700/30 overflow-hidden animate-slide-down">
                      <div className="py-2" onClick={(e) => e.stopPropagation()}>
                        {/* Enhanced User Info Header */}
                        <div className="px-4 py-4 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10">
                          <div className="flex items-center space-x-3">
                            <div className="relative">
                              <img
                                className="h-12 w-12 rounded-full object-cover border-2 border-purple-200 dark:border-purple-600 shadow-md animate-fade-in"
                                src={user.avatar?.url || '/default-avatar.png'}
                                alt={user.name}
                              />
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full animate-pulse"></div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-gray-900 dark:text-white break-words animate-fade-in-right">{user.name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 break-words animate-fade-in-right" style={{ animationDelay: '0.1s' }}>{user.email}</p>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 dark:from-purple-900/30 dark:to-blue-900/30 dark:text-purple-200 mt-1 shadow-sm animate-fade-in-right" style={{ animationDelay: '0.2s' }}>
                                {user.role}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Enhanced Menu Items */}
                        <div className="py-2">
                          <a
                            href="/profile"
                            className="group flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-700 dark:hover:text-purple-300 transition-all duration-200 animate-slide-in-right"
                            onClick={() => setDropdownOpen(false)}
                          >
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 transition-colors duration-200 mr-3 group-hover:animate-bounce">
                              <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            </div>
                            <span className="font-medium">Your Profile</span>
                          </a>
                          <a
                            href={getDashboardByRole(user.role)}
                            className="group flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-200 animate-slide-in-right"
                            style={{ animationDelay: '0.1s' }}
                            onClick={() => setDropdownOpen(false)}
                          >
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors duration-200 mr-3 group-hover:animate-bounce">
                              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                              </svg>
                            </div>
                            <span className="font-medium">Dashboard</span>
                          </a>
                        </div>
                        
                        <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-2">
                          <button
                            onClick={handleLogout}
                            className="group flex items-center w-full px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 dark:hover:text-red-300 transition-all duration-200 animate-slide-in-right"
                            style={{ animationDelay: '0.2s' }}
                          >
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors duration-200 mr-3 group-hover:animate-bounce">
                              <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                              </svg>
                            </div>
                            <span className="font-medium">Sign out</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3 animate-fade-in-right">
                  <a
                    href="/login"
                    className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 px-4 py-2 text-sm font-medium transition-all duration-200 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-900/20 transform hover:scale-105"
                  >
                    Sign in
                  </a>
                  <a
                    href="/register"
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 transform hover:scale-105 hover:-translate-y-0.5 shadow-lg hover:shadow-xl animate-pulse-glow"
                  >
                    Sign up
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Mobile dropdown overlay */}
        {dropdownOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity duration-200 animate-fade-in"
            onClick={() => setDropdownOpen(false)}
          ></div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
