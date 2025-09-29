import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { useLocation } from 'react-router-dom';
import { 
  FaHome, 
  FaPuzzlePiece, 
  FaBook, 
  FaTrophy, 
  FaChartLine, 
  FaStickyNote,
  FaCog,
  FaQuestionCircle,
  FaUsers,
  FaUserGraduate,
  FaUserShield,
  FaDatabase,
  FaCode,
  FaTools,
  FaBug,
  FaFileAlt,
  FaPlug,
  FaSignOutAlt,
  FaUser,
  FaTimes,
  FaPhone
} from 'react-icons/fa';
import { 
  MdDashboard, 
  MdAnalytics, 
  MdSettings, 
  MdHealthAndSafety,
  MdApi,
  MdMonitor
} from 'react-icons/md';
import { AiTwotoneNotification } from 'react-icons/ai';
import { IoMdClose } from 'react-icons/io';
import { HiUserGroup } from 'react-icons/hi';
import announcementApi from '../../api/announcementApi';


const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAuthenticated, isLoggingIn, token } = useAuth();
  const { showSuccess } = useNotification();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [currentPath, setCurrentPath] = useState(location.pathname);
  const previousPathRef = useRef(location.pathname);


  // Debug log to see if component receives isOpen prop changes
  useEffect(() => {
    console.log('🔵 Sidebar: isOpen prop changed to:', isOpen);
  }, [isOpen]);


  // Update current path and handle route changes
  useEffect(() => {
    const newPath = location.pathname;
    
    if (previousPathRef.current !== newPath && isOpen) {
      console.log('Sidebar: Route changed, auto-closing sidebar');
      onClose();
    }
    
    setCurrentPath(newPath);
    previousPathRef.current = newPath;
  }, [location.pathname, isOpen, onClose]);


  // Auth state checking
  useEffect(() => {
    if (user && isAuthenticated && token && !isLoggingIn) {
      fetchUnreadCount();
    } else {
      setUnreadCount(0);
    }
  }, [user, isAuthenticated, token, isLoggingIn]);


  const fetchUnreadCount = async () => {
    try {
      if (!user || !isAuthenticated || !token || isLoggingIn) {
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
      console.warn('Sidebar: Failed to fetch unread count:', error.message);
      setUnreadCount(0);
    }
  };


  const handleLogout = async () => {
    try {
      setUnreadCount(0);
      await logout();
      showSuccess('Successfully logged out!');
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };


  const handleCloseClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Sidebar: Close button clicked');
    onClose();
  };


  const handleNavItemClick = (path) => {
    console.log('Sidebar: Nav item clicked:', path);
    onClose();
  };


  const handleOverlayClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Sidebar: Overlay clicked');
    onClose();
  };


  const isActive = (path) => {
    if (path === '/' && currentPath === '/') return true;
    return currentPath.startsWith(path) && path !== '/';
  };


  const NavItem = ({ icon: Icon, text, path, badge = null, onClick = null }) => (
    <li>
      {onClick ? (
        <button
          onClick={onClick}
          className="w-full flex items-center px-4 py-3 text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-900/20 dark:hover:to-blue-900/20 hover:text-purple-700 dark:hover:text-purple-300 transition-all duration-200 text-left rounded-lg mx-2"
        >
          <Icon className="text-lg mr-3 flex-shrink-0" />
          <span className="font-medium flex-1">{text}</span>
          {badge && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center animate-pulse font-semibold shadow-sm">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </button>
      ) : (
        <a
          href={path}
          className={`flex items-center px-4 py-3 transition-all duration-200 rounded-lg mx-2 ${
            isActive(path)
              ? 'bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-700 dark:text-purple-300 border-r-4 border-purple-500 shadow-sm'
              : 'text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-900/20 dark:hover:to-blue-900/20 hover:text-purple-700 dark:hover:text-purple-300'
          }`}
          onClick={() => handleNavItemClick(path)}
        >
          <Icon className="text-lg mr-3 flex-shrink-0" />
          <span className="font-medium flex-1">{text}</span>
          {badge && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center animate-pulse font-semibold shadow-sm">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </a>
      )}
    </li>
  );


  const NavSection = ({ title, children }) => (
    <div className="mb-6">
      <h3 className="px-6 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        {title}
      </h3>
      <ul className="space-y-1">
        {children}
      </ul>
    </div>
  );


  const getNavigationItems = () => {
    if (!user) {
      return (
        <div className="px-6 py-8">
          <div className="space-y-4">
            <a
              href="/login"
              className="w-full text-center block py-3 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md font-medium"
              onClick={() => handleNavItemClick('/login')}
            >
              <FaUser className="inline mr-2" />
              Login
            </a>
            <a
              href="/register"
              className="w-full text-center block py-3 px-4 border-2 border-purple-300 dark:border-purple-600 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all duration-200 font-medium"
              onClick={() => handleNavItemClick('/register')}
            >
              <FaUserGraduate className="inline mr-2" />
              Sign Up
            </a>
          </div>
        </div>
      );
    }

    const commonItems = (
      <NavSection title="Learning">
        <NavItem icon={FaPuzzlePiece} text="Problems" path="/problems" />
        <NavItem icon={FaBook} text="Courses" path="/courses" />
        <NavItem icon={FaTrophy} text="Leaderboard" path="/leaderboard" />
        <NavItem icon={FaChartLine} text="Progress" path="/progress" />
        <NavItem icon={FaStickyNote} text="Notes" path="/notes" />
        <NavItem 
          icon={AiTwotoneNotification} 
          text="Announcements" 
          path="/announcements" 
          badge={unreadCount > 0 ? unreadCount : null} 
        />
      </NavSection>
    );

    const studentItems = (
      <>
        <NavSection title="Dashboard">
          <NavItem icon={FaHome} text="Dashboard" path="/student/dashboard" />
        </NavSection>
        {commonItems}
        <NavSection title="Account">
          <NavItem icon={FaCog} text="Settings" path="/profile" />
          <NavItem icon={FaQuestionCircle} text="Help & Support" path="/help" />
        </NavSection>
      </>
    );

    const menteeItems = (
      <>
        <NavSection title="Mentor Dashboard">
          <NavItem icon={MdDashboard} text="Mentor Home" path="/mentee/dashboard" />
          <NavItem icon={HiUserGroup} text="Batch Management" path="/mentee/batches" />
          <NavItem icon={FaChartLine} text="Student Progress" path="/mentee/students" />
        </NavSection>
        {commonItems}
        <NavSection title="Tools">
          <NavItem icon={FaCog} text="Settings" path="/settings" />
          <NavItem icon={FaPhone} text="Contact Admin" path="/contact" />
        </NavSection>
      </>
    );

    const adminItems = (
      <>
        <NavSection title="Administration">
          <NavItem icon={MdDashboard} text="Admin Dashboard" path="/admin/dashboard" />
          <NavItem icon={FaUsers} text="User Management" path="/admin/users" />
          <NavItem icon={FaPuzzlePiece} text="Problem Management" path="/admin/problems" />
          <NavItem icon={FaBook} text="Course Management" path="/admin/courses" />
          <NavItem icon={AiTwotoneNotification} text="Announcements" path="/admin/announcements" />
          <NavItem icon={MdAnalytics} text="Analytics" path="/admin/analytics" />
        </NavSection>
        {commonItems}
        <NavSection title="System">
          <NavItem icon={MdSettings} text="System Settings" path="/admin/settings" />
          <NavItem icon={MdApi} text="API Documentation" path="/admin/api-docs" />
        </NavSection>
      </>
    );

    const developerItems = (
      <>
        <NavSection title="Development">
          <NavItem icon={FaCode} text="Developer Dashboard" path="/admin/dashboard" />
          <NavItem icon={FaDatabase} text="Database" path="/admin/database" />
          <NavItem icon={MdMonitor} text="API Monitoring" path="/admin/api" />
          <NavItem icon={MdHealthAndSafety} text="System Health" path="/admin/health" />
        </NavSection>
        <NavSection title="Administration">
          <NavItem icon={FaUsers} text="User Management" path="/admin/users" />
          <NavItem icon={FaPuzzlePiece} text="Problem Management" path="/admin/problems" />
          <NavItem icon={MdAnalytics} text="Analytics" path="/admin/analytics" />
        </NavSection>
        {commonItems}
        <NavSection title="Developer Tools">
          <NavItem icon={FaBug} text="Debug Console" path="/admin/debug" />
          <NavItem icon={FaFileAlt} text="Logs" path="/admin/logs" />
          <NavItem icon={FaPlug} text="Integrations" path="/admin/integrations" />
        </NavSection>
      </>
    );

    switch (user?.role) {
      case 'Student':
        return studentItems;
      case 'Mentee':
        return menteeItems;
      case 'Admin':
        return adminItems;
      case 'Developer':
        return developerItems;
      default:
        return studentItems;
    }
  };

  console.log('🔵 Sidebar: Rendering with isOpen =', isOpen);

  return (
    <>
      {/* Overlay - only show when sidebar is open, positioned behind sidebar */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 backdrop-blur-sm"
          onClick={handleOverlayClick}
          style={{ zIndex: 40 }}
        ></div>
      )}

      {/* Sidebar - with higher z-index than overlay */}
      <div
        className={`fixed inset-y-0 left-0 w-80 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ 
          zIndex: 50,
          willChange: 'transform'
        }}
      >
        <div className="flex flex-col h-full">
          {/* Header with Close Button - Updated with your logo */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <a 
              href="/" 
              className="group flex items-center space-x-3 hover:opacity-80 transition-all duration-300"
              onClick={() => handleNavItemClick('/')}
            >
              <div className="flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="Alpha Knowledge Logo" 
                  className="w-10 h-10 object-contain transition-all duration-300 group-hover:scale-110 animate-pulse-subtle drop-shadow-md group-hover:drop-shadow-lg" 
                />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent group-hover:from-purple-700 group-hover:via-blue-700 group-hover:to-cyan-700 transition-all duration-300 animate-text-shimmer">
                  Alpha Knowledge
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300">
                  Learning Platform
                </p>
              </div>
            </a>
            
            {/* Close button with better styling and animations */}
            <button
              type="button"
              onClick={handleCloseClick}
              className="inline-flex items-center justify-center p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-700/50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm transform hover:scale-110 hover:rotate-90"
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              <IoMdClose className="w-6 h-6 transition-transform duration-200" />
            </button>
          </div>

          {/* User Profile with animations */}
          {user && (
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 animate-fade-in-up">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={user.avatar?.url || '/default-avatar.png'}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-200 dark:border-purple-600 transition-all duration-300 hover:border-purple-300 dark:hover:border-purple-500 hover:shadow-lg"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full animate-pulse"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate animate-fade-in-right">
                    {user.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate animate-fade-in-right" style={{ animationDelay: '0.1s' }}>
                    {user.email}
                  </p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 dark:from-purple-900/30 dark:to-blue-900/30 dark:text-purple-200 animate-fade-in-right" style={{ animationDelay: '0.2s' }}>
                    {user.role}
                  </span>
                </div>
              </div>
              
              {/* XP Display for Students with enhanced animations */}
              {(user.role === 'Student' || user.role === 'Mentee') && (
                <div className="mt-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-100 dark:border-purple-800 animate-slide-in-up hover:shadow-md transition-all duration-300" style={{ animationDelay: '0.3s' }}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">Experience Points</span>
                    <span className="font-bold text-purple-600 dark:text-purple-400 animate-number-count">
                      {user.xp || 0} XP
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-full h-2 transition-all duration-500 animate-progress-fill"
                        style={{ 
                          width: `${((user.xp || 0) % 100)}%` 
                        }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span className="animate-fade-in-left">Level {Math.floor((user.xp || 0) / 100) + 1}</span>
                      <span className="animate-fade-in-right">{100 - ((user.xp || 0) % 100)} XP to next</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation with staggered animations */}
          <div className="flex-1 overflow-y-auto py-6 bg-white dark:bg-gray-800">
            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              {getNavigationItems()}
            </div>
          </div>

          {/* Footer Actions with animations */}
          {user && (
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
              <div className="space-y-2">
                <a
                  href="/profile"
                  className="flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg transition-all duration-200 group transform hover:scale-105"
                  onClick={() => handleNavItemClick('/profile')}
                >
                  <FaUser className="text-lg mr-3 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors group-hover:animate-bounce" />
                  <span className="font-medium">Profile Settings</span>
                </a>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200 group transform hover:scale-105"
                >
                  <FaSignOutAlt className="text-lg mr-3 group-hover:scale-110 transition-transform group-hover:animate-bounce" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
