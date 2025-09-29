// src/pages/AnnouncementsPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import AnnouncementAPI from '../api/announcementApi';

import {
  FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaBullhorn,
  FaChevronDown, FaDotCircle, FaBell, FaFilter, FaTimesCircle, FaSync,
  FaSearch, FaTags, FaBolt, FaLayerGroup, FaEraser, FaEye, FaUsers,
  FaArrowLeft, FaArrowRight, FaHome, FaStar, FaPlay
} from 'react-icons/fa';
import { 
  MdVisibility, MdVisibilityOff, MdFilterList, MdTrendingUp, 
  MdRefresh, MdMarkEmailRead
} from 'react-icons/md';
import { 
  HiSparkles, HiLightningBolt, HiPuzzle, HiAcademicCap, 
  HiChartBar, HiClock
} from 'react-icons/hi';

const announcementTypes = [
  {
    value: 'info', label: 'Info', icon: <FaInfoCircle />,
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
  },
  {
    value: 'success', label: 'Success', icon: <FaCheckCircle />,
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800"
  },
  {
    value: 'urgent', label: 'Urgent', icon: <FaExclamationTriangle />,
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800"
  },
  {
    value: 'general', label: 'General', icon: <FaBullhorn />,
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
  }
];

const priorityLevels = [
  {
    value: 'low', label: 'Low',
    color: "bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
  },
  {
    value: 'medium', label: 'Medium',
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
  },
  {
    value: 'high', label: 'High',
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border border-orange-200 dark:border-orange-800"
  },
  {
    value: 'urgent', label: 'Urgent',
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800"
  }
];

const AnnouncementsPage = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    unreadOnly: false,
    priority: '',
    type: '',
    search: ''
  });

  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [localReadStatus, setLocalReadStatus] = useState({});
  
  // Auto-read functionality state with refs to prevent re-creation
  const autoReadTimersRef = useRef({});
  const readingProgressRef = useRef({});
  const [readingProgress, setReadingProgress] = useState({});
  const observerRef = useRef(null);
  const isInitializedRef = useRef(false);

  // Stable functions using useCallback
  const isAnnouncementRead = useCallback((announcementId) => {
    if (localReadStatus.hasOwnProperty(announcementId)) {
      return localReadStatus[announcementId];
    }
    
    const announcement = announcements.find(a => a._id === announcementId);
    return announcement && (announcement.readBy || []).some(read => read.userId === user?.id);
  }, [localReadStatus, announcements, user?.id]);

  const handleAutoRead = useCallback(async (announcementId) => {
    if (isAnnouncementRead(announcementId)) return;

    try {
      console.log(`🔄 Marking announcement as read: ${announcementId}`);
      await AnnouncementAPI.markAsRead(announcementId);
      
      // Update local read status immediately
      setLocalReadStatus(prev => ({
        ...prev,
        [announcementId]: true
      }));

      // Update the announcement in the list
      setAnnouncements(prev => prev.map(a =>
        a._id === announcementId
          ? {
              ...a,
              readBy: [...(a.readBy || []),
                { userId: user?.id, readAt: new Date().toISOString() }]
            }
          : a
      ));

      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // Show subtle success message
      showSuccess('📖 Announcement automatically marked as read', { duration: 2000 });
      
    } catch (err) {
      console.error('Failed to auto-read announcement:', err);
    }
  }, [isAnnouncementRead, user?.id, showSuccess]);

  // Stable cleanup function
  const cleanupTimers = useCallback(() => {
    Object.values(autoReadTimersRef.current).forEach(({ readTimer, progressTimer }) => {
      if (readTimer) clearTimeout(readTimer);
      if (progressTimer) clearInterval(progressTimer);
    });
    autoReadTimersRef.current = {};
    readingProgressRef.current = {};
    setReadingProgress({});
  }, []);

  // Initialize IntersectionObserver only once
  useEffect(() => {
    if (isInitializedRef.current || !user?.id) return;
    
    isInitializedRef.current = true;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const announcementId = entry.target.getAttribute('data-announcement-id');
          if (!announcementId) return;

          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            // Check if already read or timer already exists
            if (localReadStatus[announcementId] || autoReadTimersRef.current[announcementId]) {
              return;
            }

            console.log(`📖 Starting auto-read timer for announcement: ${announcementId}`);
            
            // Start progress tracking
            readingProgressRef.current[announcementId] = 0;
            setReadingProgress(prev => ({
              ...prev,
              [announcementId]: 0
            }));

            // Progress animation
            let progress = 0;
            const progressTimer = setInterval(() => {
              progress += 2; // 2% every 60ms = 3 seconds total
              readingProgressRef.current[announcementId] = progress;
              setReadingProgress(prev => ({
                ...prev,
                [announcementId]: progress
              }));

              if (progress >= 100) {
                clearInterval(progressTimer);
              }
            }, 60);

            // Auto-read timer
            const readTimer = setTimeout(() => {
              console.log(`✅ Auto-reading announcement: ${announcementId}`);
              handleAutoRead(announcementId);
              
              // Clear progress after a short delay
              setTimeout(() => {
                delete readingProgressRef.current[announcementId];
                setReadingProgress(prev => {
                  const newProgress = { ...prev };
                  delete newProgress[announcementId];
                  return newProgress;
                });
              }, 1000);
            }, 3000);

            autoReadTimersRef.current[announcementId] = { readTimer, progressTimer };

          } else {
            // Clear timers if announcement goes out of view
            const timers = autoReadTimersRef.current[announcementId];
            if (timers) {
              const { readTimer, progressTimer } = timers;
              if (readTimer) clearTimeout(readTimer);
              if (progressTimer) clearInterval(progressTimer);
              
              delete autoReadTimersRef.current[announcementId];
              delete readingProgressRef.current[announcementId];

              setReadingProgress(prev => {
                const newProgress = { ...prev };
                delete newProgress[announcementId];
                return newProgress;
              });
            }
          }
        });
      },
      {
        threshold: [0.6, 0.8, 1.0],
        rootMargin: '0px 0px -50px 0px'
      }
    );

    observerRef.current = observer;

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      cleanupTimers();
    };
  }, [user?.id, handleAutoRead, cleanupTimers]); // Only depend on stable values

  // Observe announcement cards when they change
  useEffect(() => {
    if (!observerRef.current || announcements.length === 0) return;

    // Small delay to ensure DOM elements are rendered
    const timeoutId = setTimeout(() => {
      const announcementCards = document.querySelectorAll('[data-announcement-id]');
      announcementCards.forEach(card => {
        if (observerRef.current) {
          observerRef.current.observe(card);
        }
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [announcements.length]); // Only re-observe when announcements count changes

  useEffect(() => {
    fetchAnnouncements();
    fetchUnreadCount();
  }, [filters.page, filters.limit, filters.unreadOnly, filters.priority, filters.type, filters.search]);

  const fetchAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filters };
      Object.keys(params).forEach(k => {
        if (params[k] === '' || params[k] === null || params[k] === undefined) delete params[k];
      });
      
      const response = await AnnouncementAPI.getAnnouncements(params);
      if (response.success) {
        setAnnouncements(response.data.announcements);
        setPagination(response.data.pagination);
        
        // Initialize local read status from server data
        const readStatus = {};
        response.data.announcements.forEach(announcement => {
          readStatus[announcement._id] = (announcement.readBy || []).some(read => read.userId === user?.id);
        });
        setLocalReadStatus(prev => ({ ...prev, ...readStatus }));
      } else {
        throw new Error(response.message || 'Failed to fetch announcements');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch announcements');
      showError(err.message || 'Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await AnnouncementAPI.getUnreadCount();
      if (response.success) setUnreadCount(response.data.unreadCount);
    } catch (err) {
      // Silent fail for unread count
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    cleanupTimers();
    
    await fetchAnnouncements();
    await fetchUnreadCount();
    setRefreshing(false);
  };

  const handleFilterChange = (newFilters) => {
    cleanupTimers(); // Clean up timers when filters change
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    cleanupTimers(); // Clean up timers when page changes
    setFilters(prev => ({ ...prev, page }));
  };

  const clearFilters = () => {
    cleanupTimers();
    setFilters({
      page: 1, limit: 20, unreadOnly: false, priority: '', type: '', search: ''
    });
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getTypeDisplay = (type) => announcementTypes.find(t => t.value === type) || announcementTypes[0];
  const getPriorityDisplay = (priority) => priorityLevels.find(p => p.value === priority) || priorityLevels[1];

  const isExpired = (expiresAt) => expiresAt && new Date(expiresAt) < new Date();
  const getAnnouncementMessage = (a) => a.message || a.content || '';

  // Enhanced Pagination Component
  const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    const pages = [];
    const maxVisible = 10;
    let start = Math.max(1, currentPage - 5);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    return (
      <div className="bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10 px-6 py-4 flex items-center justify-between border-t border-gray-200/50 dark:border-gray-700/50">
        <div className="flex-1 flex justify-between sm:hidden">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex items-center px-4 py-2 border border-gray-300/50 dark:border-gray-600/50 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50 transition-all duration-300"
          >
            <FaArrowLeft className="mr-2" />
            Previous
          </button>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex items-center px-4 py-2 border border-gray-300/50 dark:border-gray-600/50 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50 transition-all duration-300"
          >
            Next
            <FaArrowRight className="ml-2" />
          </button>
        </div>
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center space-x-2">
            <FaEye className="text-gray-500" />
            <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
              Showing{' '}
              <span className="font-bold text-purple-600 dark:text-purple-400">
                {((currentPage - 1) * filters.limit) + 1}
              </span>{' '}
              to{' '}
              <span className="font-bold text-purple-600 dark:text-purple-400">
                {Math.min(currentPage * filters.limit, pagination.total)}
              </span>{' '}
              of{' '}
              <span className="font-bold text-purple-600 dark:text-purple-400">{pagination.total}</span>{' '}
              announcements
            </p>
          </div>
          <div>
            <nav className="relative z-0 inline-flex rounded-2xl shadow-lg -space-x-px">
              {pages.map(page => {
                const isActive = page === currentPage;
                return (
                  <button
                    key={page}
                    onClick={() => onPageChange(page)}
                    className={`relative inline-flex items-center px-4 py-2 text-sm font-bold transition-all duration-300 ${
                      isActive
                        ? 'z-10 bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg transform scale-110'
                        : 'bg-white/70 dark:bg-gray-800/70 border border-gray-300/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:scale-105'
                    } ${
                      page === pages[0] ? 'rounded-l-2xl' : page === pages[pages.length - 1] ? 'rounded-r-2xl' : ''
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    );
  };

  // Stable Announcement Card Component
  const AnnouncementCard = React.memo(({ announcement }) => {
    const isRead = isAnnouncementRead(announcement._id);
    const expired = isExpired(announcement.expiresAt);
    const message = getAnnouncementMessage(announcement);
    const typeDisplay = getTypeDisplay(announcement.type);
    const priorityDisplay = getPriorityDisplay(announcement.priority);
    const progress = readingProgress[announcement._id] || 0;
    const isReading = progress > 0 && progress < 100;

    return (
      <div 
        data-announcement-id={announcement._id}
        className={`group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 transition-all duration-300 hover:shadow-3xl hover:scale-[1.02] ${
          !isRead && !expired ? 'ring-2 ring-purple-500/20 dark:ring-purple-400/30' : ''
        } ${expired ? 'opacity-60' : ''} ${isRead ? 'bg-gray-50/80 dark:bg-gray-900/80' : ''} animate-fade-in-up relative overflow-hidden`}
      >
        {/* Auto-read progress bar */}
        {isReading && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-xl ${
                isRead 
                  ? 'bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700/30 dark:to-gray-800/30' 
                  : 'bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30'
              }`}>
                {typeDisplay.icon}
              </div>
              <h3 className={`text-xl font-bold transition-colors ${
                isRead ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'
              }`}>
                {announcement.title}
              </h3>
              
              {/* Status indicators */}
              {!isRead && !expired && !isReading && (
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white animate-pulse shadow-lg">
                  New
                </span>
              )}
              
              {isReading && (
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white animate-pulse shadow-lg">
                  📖 Reading...
                </span>
              )}
              
              {isRead && (
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-gray-400 to-gray-500 text-white shadow-lg">
                  ✅ Read
                </span>
              )}
              
              <span className={`px-3 py-1 text-xs font-bold rounded-xl ${typeDisplay.color} shadow-sm`}>
                {typeDisplay.label}
              </span>
              <span className={`px-3 py-1 text-xs font-bold rounded-xl ${priorityDisplay.color} shadow-sm`}>
                {priorityDisplay.label}
              </span>
            </div>
            
            <p className={`mb-6 text-lg leading-relaxed ${
              isRead ? 'text-gray-500 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'
            }`}>
              {message || 'No message content'}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg">
                  <FaEye className="text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Read By</p>
                  <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {announcement.readBy?.length || 0} users
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  announcement.isActive 
                    ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30' 
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 dark:from-gray-700/30 dark:to-slate-700/30'
                }`}>
                  <FaBell className={announcement.isActive ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</p>
                  <p className={`text-lg font-bold ${
                    announcement.isActive ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    {announcement.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>

              {announcement.expiresAt && (
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    expired 
                      ? 'bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30' 
                      : 'bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30'
                  }`}>
                    <HiClock className={expired ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {expired ? 'Expired' : 'Expires'}
                    </p>
                    <p className={`text-sm font-bold ${
                      expired ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'
                    }`}>
                      {formatDate(announcement.expiresAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center space-x-2">
                  <div className="p-1 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-lg">
                    <FaUsers className="text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="font-medium">{announcement.createdBy?.name || 'Admin'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="p-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                    <HiClock className="text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-medium">{formatTimeAgo(announcement.createdAt)}</span>
                </div>
              </div>

              {/* Auto-read info */}
              {!isRead && !expired && !isReading && (
                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                  <FaEye className="text-purple-500" />
                  <span>Auto-reads after 3s</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  });

  // Loading state
  if (loading && !refreshing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-2xl animate-pulse"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto p-6">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-pulse">
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="h-12 bg-gradient-to-r from-purple-300 to-blue-300 dark:from-purple-700 dark:to-blue-700 rounded-2xl w-32"></div>
                <div className="h-8 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-800 dark:to-blue-800 rounded-lg flex-1"></div>
              </div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-32 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-3xl animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
      {/* Enhanced Animated Background Elements */}
      <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/10 rounded-full mix-blend-multiply filter blur-2xl animate-pulse"></div>
      </div>

      <div className="relative max-w-7xl mx-auto p-6 space-y-8">
        {/* Enhanced Header Section */}
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                <FaBullhorn className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Announcements
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiAcademicCap className="text-purple-500" />
                  <span>Stay updated with the latest news • Auto-reads after 3 seconds</span>
                </p>
              </div>
            </div>
            
            <div className="animate-fade-in-right">
              <a
                href="/"
                className="group flex items-center px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaHome className="mr-3 group-hover:-translate-x-1 transition-transform duration-200" />
                <span className="font-medium">Back to Home</span>
                <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <FaArrowLeft className="text-sm" />
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-slide-in-up">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                <FaBullhorn className="text-2xl text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-purple-600 dark:text-purple-400">Total</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  {pagination.total}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl shadow-lg">
                <FaDotCircle className="text-2xl text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-red-600 dark:text-red-400">Unread</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                  {unreadCount}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl shadow-lg">
                <FaEye className="text-2xl text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-blue-600 dark:text-blue-400">Page</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {pagination.page}/{pagination.pages}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg">
                <FaCheckCircle className="text-2xl text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-green-600 dark:text-green-400">Showing</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {announcements.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Filters Section */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-slide-in-up">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl">
                <MdFilterList className="text-xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Filters</h2>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-800 dark:text-purple-300 rounded-xl font-medium hover:from-purple-200 hover:to-blue-200 dark:hover:from-purple-900/50 dark:hover:to-blue-900/50 transition-all duration-300 border border-purple-200 dark:border-purple-800"
              >
                <FaFilter className="mr-2" />
                {showFilters ? 'Hide' : 'Show'} Filters
                <FaChevronDown className={`ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50"
              >
                <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Search Input */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                  <FaSearch className="text-purple-500" />
                  <span>Search</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 pl-10"
                    placeholder="Search announcements..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange({ search: e.target.value })}
                  />
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                </div>
              </div>
              
              {/* Priority Filter */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                  <FaBolt className="text-yellow-500" />
                  <span>Priority</span>
                </label>
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                    value={filters.priority}
                    onChange={(e) => handleFilterChange({ priority: e.target.value })}
                  >
                    <option value="">All Priorities</option>
                    {priorityLevels.map(priority => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                  <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
                </div>
              </div>
              
              {/* Type Filter */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                  <FaTags className="text-blue-500" />
                  <span>Type</span>
                </label>
                <div className="relative">
                  <select
                    className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                    value={filters.type}
                    onChange={(e) => handleFilterChange({ type: e.target.value })}
                  >
                    <option value="">All Types</option>
                    {announcementTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
                </div>
              </div>
              
              {/* Read Status */}
              <div className="group">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                  <MdVisibility className="text-green-500" />
                  <span>Status</span>
                </label>
                <div className="flex items-center space-x-4 mt-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="readStatus"
                      checked={!filters.unreadOnly}
                      onChange={() => handleFilterChange({ unreadOnly: false })}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">All</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="readStatus"
                      checked={filters.unreadOnly}
                      onChange={() => handleFilterChange({ unreadOnly: true })}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 font-medium">Unread</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Active Filters Summary */}
          {(filters.search || filters.priority || filters.type || filters.unreadOnly) && (
            <div className="mt-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50 animate-fade-in">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                  <FaFilter className="text-purple-500" />
                  <span>Active filters:</span>
                </span>
                {filters.search && (
                  <span className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-800 dark:text-purple-300 rounded-xl text-sm font-bold border border-purple-200 dark:border-purple-800 shadow-sm">
                    <FaSearch className="mr-2 text-xs" />
                    "{filters.search}"
                  </span>
                )}
                {filters.priority && (
                  <span className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 text-yellow-800 dark:text-yellow-300 rounded-xl text-sm font-bold border border-yellow-200 dark:border-yellow-800 shadow-sm">
                    <FaBolt className="mr-2 text-xs" />
                    {filters.priority}
                  </span>
                )}
                {filters.type && (
                  <span className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-800 dark:text-blue-300 rounded-xl text-sm font-bold border border-blue-200 dark:border-blue-800 shadow-sm">
                    <FaTags className="mr-2 text-xs" />
                    {filters.type}
                  </span>
                )}
                {filters.unreadOnly && (
                  <span className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-300 rounded-xl text-sm font-bold border border-green-200 dark:border-green-800 shadow-sm">
                    <MdVisibilityOff className="mr-2 text-xs" />
                    Unread Only
                  </span>
                )}
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  <FaEraser className="mr-2 text-xs" />
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-red-200/50 dark:border-red-800/50 p-8 text-center animate-bounce-in">
            <div className="relative inline-block mb-6">
              <FaExclamationTriangle className="text-6xl text-red-500 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-pink-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-red-900 dark:text-red-300 mb-4">
              Something went wrong
            </h3>
            <p className="text-red-700 dark:text-red-400 mb-6 text-lg">{error}</p>
            <button
              onClick={fetchAnnouncements}
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaSync className="mr-3" />
              Try Again
            </button>
          </div>
        )}

        {/* Announcements List */}
        {announcements.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <FaBullhorn className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No announcements found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              {filters.unreadOnly
                ? "🎉 You're all caught up! No unread announcements."
                : "There are no announcements to display at the moment."
              }
            </p>
            {(filters.search || filters.priority || filters.type || filters.unreadOnly) && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaEraser className="mr-3" />
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-6 mb-8">
              {announcements.map((announcement, index) => (
                <div key={announcement._id} style={{ animationDelay: `${index * 0.1}s` }}>
                  <AnnouncementCard announcement={announcement} />
                </div>
              ))}
            </div>

            {/* Enhanced Pagination */}
            {pagination.pages > 1 && (
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 overflow-hidden animate-slide-in-up">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(-180deg); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in-right {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes text-shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-slide-in-up { animation: slide-in-up 0.8s ease-out; }
        .animate-fade-in-right { animation: fade-in-right 0.6s ease-out; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out; }
        .animate-text-shimmer { animation: text-shimmer 3s ease-in-out infinite; }
        .animate-fade-in { animation: fade-in-up 0.4s ease-out; }
      `}</style>
    </div>
  );
};

export default AnnouncementsPage;
