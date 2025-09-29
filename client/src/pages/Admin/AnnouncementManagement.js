// src/pages/admin/AnnouncementManagement.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import announcementApi from '../../api/announcementApi';
import menteeApi from '../../api/menteeApi';

import {
  FaBullhorn, FaPlus, FaEdit, FaTrash, FaEye, FaUsers, FaClock,
  FaHome, FaArrowLeft, FaArrowRight, FaFilter, FaTags, FaBolt,
  FaInfoCircle, FaCheckCircle, FaExclamationTriangle, FaTimesCircle,
  FaCalendarAlt, FaLayerGroup, FaCheck, FaTimes
} from 'react-icons/fa';
import {
  MdAnnouncement, MdEdit, MdDelete, MdVisibility, MdFilterList,
  MdPublic, MdGroup, MdSchedule, MdPriorityHigh, MdInfo,
  MdCheckCircle, MdWarning, MdError, MdClose, MdAdd
} from 'react-icons/md';
import {
  HiSparkles, HiLightningBolt, HiPuzzle, HiAcademicCap,
  HiChartBar, HiClock, HiBookOpen, HiCollection, HiBadgeCheck,
  HiExclamation, HiX
} from 'react-icons/hi';

const AnnouncementManagement = () => {
  const { user } = useAuth();
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [announcements, setAnnouncements] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  
  const [announcementData, setAnnouncementData] = useState({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    targetRoles: [],
    targetBatches: [],
    targetCourses: [],
    expiresAt: '',
    isActive: true
  });
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    isActive: '',
    priority: '',
    type: ''
  });
  
  const [actionLoading, setActionLoading] = useState(false);

  const announcementTypes = [
    { 
      value: 'info', 
      label: 'Info', 
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800', 
      icon: <FaInfoCircle />
    },
    { 
      value: 'success', 
      label: 'Success', 
      color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800', 
      icon: <FaCheckCircle />
    },
    { 
      value: 'warning', 
      label: 'Warning', 
      color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800', 
      icon: <FaExclamationTriangle />
    },
    { 
      value: 'error', 
      label: 'Error', 
      color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800', 
      icon: <FaTimesCircle />
    }
  ];

  const priorityLevels = [
    { 
      value: 'low', 
      label: 'Low', 
      color: 'bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300 border border-gray-200 dark:border-gray-600',
      icon: <HiSparkles />
    },
    { 
      value: 'medium', 
      label: 'Medium', 
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
      icon: <HiLightningBolt />
    },
    { 
      value: 'high', 
      label: 'High', 
      color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border border-orange-200 dark:border-orange-800',
      icon: <FaBolt />
    },
    { 
      value: 'urgent', 
      label: 'Urgent', 
      color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800',
      icon: <HiExclamation />
    }
  ];

  const userRoles = [
    { value: 'Admin', icon: <MdPriorityHigh className="text-red-500" /> },
    { value: 'Developer', icon: <FaBolt className="text-purple-500" /> },
    { value: 'Mentee', icon: <HiAcademicCap className="text-blue-500" /> },
    { value: 'Student', icon: <FaUsers className="text-green-500" /> }
  ];

  useEffect(() => {
    fetchData();
  }, [pagination.page, pagination.limit, filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const [announcementsResponse, batchesResponse] = await Promise.all([
        announcementApi.getAllAnnouncements(params),
        menteeApi.getBatches().catch(() => ({ success: false }))
      ]);

      if (announcementsResponse.success) {
        setAnnouncements(announcementsResponse.data.announcements);
        setPagination(announcementsResponse.data.pagination);
      }

      if (batchesResponse.success) {
        setBatches(batchesResponse.data.batches);
      }
    } catch (error) {
      showError('Failed to fetch announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const data = {
        ...announcementData,
        expiresAt: announcementData.expiresAt ? new Date(announcementData.expiresAt).toISOString() : null
      };

      const response = await announcementApi.createAnnouncement(data);
      
      if (response.success) {
        showSuccess('Announcement created successfully!');
        setShowCreateModal(false);
        resetAnnouncementData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to create announcement');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateAnnouncement = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const data = {
        ...announcementData,
        expiresAt: announcementData.expiresAt ? new Date(announcementData.expiresAt).toISOString() : null
      };

      const response = await announcementApi.updateAnnouncement(editingAnnouncement._id, data);
      
      if (response.success) {
        showSuccess('Announcement updated successfully!');
        setEditingAnnouncement(null);
        resetAnnouncementData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to update announcement');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (announcementId, announcementTitle) => {
    if (!window.confirm(`Are you sure you want to delete announcement "${announcementTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await announcementApi.deleteAnnouncement(announcementId);
      if (response.success) {
        showWarning(`Announcement "${announcementTitle}" has been deleted`);
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete announcement');
    }
  };

  const startEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setAnnouncementData({
      title: announcement.title,
      message: announcement.message,
      type: announcement.type,
      priority: announcement.priority,
      targetRoles: announcement.targetRoles || [],
      targetBatches: announcement.targetBatches?.map(b => b._id) || [],
      targetCourses: announcement.targetCourses?.map(c => c._id) || [],
      expiresAt: announcement.expiresAt ? new Date(announcement.expiresAt).toISOString().split('T')[0] : '',
      isActive: announcement.isActive
    });
  };

  const resetAnnouncementData = () => {
    setAnnouncementData({
      title: '',
      message: '',
      type: 'info',
      priority: 'medium',
      targetRoles: [],
      targetBatches: [],
      targetCourses: [],
      expiresAt: '',
      isActive: true
    });
  };

  const cancelEdit = () => {
    setEditingAnnouncement(null);
    setShowCreateModal(false);
    resetAnnouncementData();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getTypeDisplay = (type) => {
    const typeInfo = announcementTypes.find(t => t.value === type);
    return typeInfo || announcementTypes[0];
  };

  const getPriorityDisplay = (priority) => {
    const priorityInfo = priorityLevels.find(p => p.value === priority);
    return priorityInfo || priorityLevels[1];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Enhanced Pagination Component
  const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);

    return (
      <div className="flex justify-center">
        <nav className="relative z-0 inline-flex rounded-2xl shadow-lg -space-x-px">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="relative inline-flex items-center px-4 py-2 rounded-l-2xl border border-gray-300/50 dark:border-gray-600/50 bg-white/70 dark:bg-gray-800/70 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50 transition-all duration-300"
          >
            <FaArrowLeft className="mr-2" />
            Previous
          </button>
          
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
                }`}
              >
                {page}
              </button>
            );
          })}
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="relative inline-flex items-center px-4 py-2 rounded-r-2xl border border-gray-300/50 dark:border-gray-600/50 bg-white/70 dark:bg-gray-800/70 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50 transition-all duration-300"
          >
            Next
            <FaArrowRight className="ml-2" />
          </button>
        </nav>
      </div>
    );
  };

  if (loading && announcements.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto p-6">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-pulse">
            <div className="space-y-6">
              <div className="h-12 bg-gradient-to-r from-purple-300 to-blue-300 dark:from-purple-700 dark:to-blue-700 rounded-2xl"></div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-32 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl" style={{ animationDelay: `${i * 0.1}s` }}></div>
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
                <MdAnnouncement className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Announcement Management
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiAcademicCap className="text-purple-500" />
                  <span>Create and manage platform-wide announcements for users</span>
                </p>
              </div>
            </div>
            
            <div className="animate-fade-in-right space-x-3 flex">
              <a
                href="/admin"
                className="group flex items-center px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaHome className="mr-3 group-hover:-translate-x-1 transition-transform duration-200" />
                <span className="font-medium">Admin Dashboard</span>
              </a>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaPlus />
                <span>Create Announcement</span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Filters Section */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-slide-in-up">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl">
              <MdFilterList className="text-xl text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Filters</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                <HiBadgeCheck className="text-green-500" />
                <span>Status</span>
              </label>
              <select
                className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                value={filters.isActive}
                onChange={(e) => handleFilterChange('isActive', e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="true">✅ Active</option>
                <option value="false">❌ Inactive</option>
              </select>
            </div>
            
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                <FaBolt className="text-yellow-500" />
                <span>Priority</span>
              </label>
              <select
                className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
              >
                <option value="">All Priorities</option>
                {priorityLevels.map(priority => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                <FaTags className="text-blue-500" />
                <span>Type</span>
              </label>
              <select
                className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <option value="">All Types</option>
                {announcementTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                <FaLayerGroup className="text-purple-500" />
                <span>Per Page</span>
              </label>
              <select
                className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                value={pagination.limit}
                onChange={(e) => setPagination(prev => ({ 
                  ...prev, 
                  limit: parseInt(e.target.value),
                  page: 1 
                }))}
              >
                <option value={10}>📄 10</option>
                <option value={20}>📃 20</option>
                <option value={50}>📑 50</option>
              </select>
            </div>
          </div>
        </div>

        {/* Announcements List */}
        {announcements.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <MdAnnouncement className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No announcements yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Create your first announcement to communicate with users.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaPlus className="mr-3" />
              Create Announcement
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-6 mb-8">
              {announcements.map((announcement, index) => {
                const typeDisplay = getTypeDisplay(announcement.type);
                const priorityDisplay = getPriorityDisplay(announcement.priority);
                
                return (
                  <div 
                    key={announcement._id} 
                    className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 transition-all duration-300 hover:shadow-3xl hover:scale-[1.02] animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-xl">
                            {typeDisplay.icon}
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {announcement.title}
                          </h3>
                          <span className={`px-3 py-1 text-xs font-bold rounded-xl shadow-sm ${typeDisplay.color}`}>
                            {typeDisplay.label}
                          </span>
                          <span className={`px-3 py-1 text-xs font-bold rounded-xl shadow-sm ${priorityDisplay.color}`}>
                            {priorityDisplay.icon}
                            <span className="ml-1">{priorityDisplay.label}</span>
                          </span>
                          <span className={`px-3 py-1 text-xs font-bold rounded-xl shadow-sm ${
                            announcement.isActive 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' 
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                          }`}>
                            {announcement.isActive ? <FaCheck className="mr-1 inline" /> : <FaTimes className="mr-1 inline" />}
                            {announcement.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        
                        <p className="text-gray-700 dark:text-gray-300 mb-6 text-lg leading-relaxed line-clamp-3">
                          {announcement.message}
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg">
                              <MdGroup className="text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Target Roles</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {announcement.targetRoles.length > 0 ? (
                                  announcement.targetRoles.map(role => {
                                    const roleInfo = userRoles.find(r => r.value === role);
                                    return (
                                      <span key={role} className="flex items-center px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-lg text-xs font-medium border border-purple-200 dark:border-purple-800">
                                        {roleInfo?.icon}
                                        <span className="ml-1">{role}</span>
                                      </span>
                                    );
                                  })
                                ) : (
                                  <span className="text-gray-500 dark:text-gray-400 text-sm">All Users</span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                              <HiCollection className="text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Target Batches</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {announcement.targetBatches?.length > 0 ? (
                                  <>
                                    {announcement.targetBatches.slice(0, 2).map(batch => (
                                      <span key={batch._id} className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg text-xs font-medium border border-green-200 dark:border-green-800">
                                        {batch.name}
                                      </span>
                                    ))}
                                    {announcement.targetBatches.length > 2 && (
                                      <span className="text-xs text-gray-500 dark:text-gray-400">
                                        +{announcement.targetBatches.length - 2} more
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-gray-500 dark:text-gray-400 text-sm">All Batches</span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 rounded-lg">
                              <FaEye className="text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Read By</p>
                              <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                                {announcement.readBy?.length || 0} users
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center space-x-2">
                              <div className="p-1 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-lg">
                                <FaUsers className="text-purple-600 dark:text-purple-400" />
                              </div>
                              <span className="font-medium">Created by {announcement.createdBy?.name}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className="p-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                                <FaClock className="text-green-600 dark:text-green-400" />
                              </div>
                              <span className="font-medium">{formatDate(announcement.createdAt)}</span>
                            </div>
                            {announcement.expiresAt && (
                              <div className="flex items-center space-x-2">
                                <div className="p-1 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 rounded-lg">
                                  <FaCalendarAlt className="text-yellow-600 dark:text-yellow-400" />
                                </div>
                                <span className="font-medium">Expires {formatDate(announcement.expiresAt)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-3 ml-8">
                        <button
                          onClick={() => startEdit(announcement)}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <MdEdit />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteAnnouncement(announcement._id, announcement.title)}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <MdDelete />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Enhanced Pagination */}
            {pagination.pages > 1 && (
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 overflow-hidden animate-slide-in-up">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
                />
              </div>
            )}
          </>
        )}

        {/* Enhanced Create/Edit Announcement Modal */}
        {(showCreateModal || editingAnnouncement) && (
          <div className="fixed inset-0 bg-gray-600/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-8 border-0 w-full max-w-4xl max-h-[95vh] overflow-y-auto shadow-2xl rounded-3xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/20">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                      <MdAnnouncement className="text-2xl text-white" />
                    </div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                      {editingAnnouncement ? 'Edit Announcement' : 'Create New Announcement'}
                    </h3>
                  </div>
                  <button
                    onClick={cancelEdit}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <MdClose className="text-2xl" />
                  </button>
                </div>
                
                <form onSubmit={editingAnnouncement ? handleUpdateAnnouncement : handleCreateAnnouncement} className="space-y-8">
                  {/* Basic Information */}
                  <div className="bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10 rounded-2xl p-6 space-y-6">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                      <FaBullhorn className="text-purple-500" />
                      <span>Basic Information</span>
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2 group">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                          <MdAnnouncement className="text-purple-500" />
                          <span>Title</span>
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                          value={announcementData.title}
                          onChange={(e) => setAnnouncementData({ ...announcementData, title: e.target.value })}
                          required
                          maxLength={200}
                          placeholder="Enter announcement title"
                        />
                      </div>
                      
                      <div className="group">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                          <FaTags className="text-blue-500" />
                          <span>Type</span>
                        </label>
                        <select
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                          value={announcementData.type}
                          onChange={(e) => setAnnouncementData({ ...announcementData, type: e.target.value })}
                        >
                          {announcementTypes.map(type => (
                            <option key={type.value} value={type.value}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="group">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                          <FaBolt className="text-orange-500" />
                          <span>Priority</span>
                        </label>
                        <select
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                          value={announcementData.priority}
                          onChange={(e) => setAnnouncementData({ ...announcementData, priority: e.target.value })}
                        >
                          {priorityLevels.map(priority => (
                            <option key={priority.value} value={priority.value}>
                              {priority.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="group">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                          <FaCalendarAlt className="text-green-500" />
                          <span>Expiry Date (Optional)</span>
                        </label>
                        <input
                          type="date"
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                          value={announcementData.expiresAt}
                          onChange={(e) => setAnnouncementData({ ...announcementData, expiresAt: e.target.value })}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          id="isActive"
                          className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                          checked={announcementData.isActive}
                          onChange={(e) => setAnnouncementData({ ...announcementData, isActive: e.target.checked })}
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                          <HiBadgeCheck className="text-green-500" />
                          <span>Active</span>
                        </label>
                      </div>
                    </div>

                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                        <MdEdit className="text-blue-500" />
                        <span>Message</span>
                      </label>
                      <textarea
                        className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                        rows={6}
                        value={announcementData.message}
                        onChange={(e) => setAnnouncementData({ ...announcementData, message: e.target.value })}
                        required
                        maxLength={2000}
                        placeholder="Write your announcement message here..."
                      />
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex justify-between">
                        <span>{announcementData.message.length}/2000 characters</span>
                        <span className={announcementData.message.length > 1800 ? 'text-red-500' : 'text-green-500'}>
                          {announcementData.message.length > 1800 ? 'Approaching limit' : 'Good length'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Target Audience */}
                  <div className="bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-6 space-y-6">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                      <MdGroup className="text-green-500" />
                      <span>Target Audience</span>
                    </h4>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                        Target Roles (leave empty for all users)
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        {userRoles.map(role => (
                          <label key={role.value} className="flex items-center p-3 bg-white/60 dark:bg-gray-700/60 rounded-xl border border-gray-200/50 dark:border-gray-600/50 hover:bg-white/80 dark:hover:bg-gray-700/80 transition-all duration-300 cursor-pointer">
                            <input
                              type="checkbox"
                              className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded mr-3"
                              checked={announcementData.targetRoles.includes(role.value)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setAnnouncementData(prev => ({
                                    ...prev,
                                    targetRoles: [...prev.targetRoles, role.value]
                                  }));
                                } else {
                                  setAnnouncementData(prev => ({
                                    ...prev,
                                    targetRoles: prev.targetRoles.filter(r => r !== role.value)
                                  }));
                                }
                              }}
                            />
                            <span className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                              {role.icon}
                              <span>{role.value}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {batches.length > 0 && (
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                          Target Batches (optional)
                        </label>
                        <div className="max-h-48 overflow-y-auto space-y-2 bg-white/40 dark:bg-gray-800/40 rounded-xl p-4 border border-gray-200/50 dark:border-gray-600/50">
                          {batches.map(batch => (
                            <label key={batch._id} className="flex items-center p-2 hover:bg-white/60 dark:hover:bg-gray-700/60 rounded-lg transition-all duration-300 cursor-pointer">
                              <input
                                type="checkbox"
                                className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded mr-3"
                                checked={announcementData.targetBatches.includes(batch._id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setAnnouncementData(prev => ({
                                      ...prev,
                                      targetBatches: [...prev.targetBatches, batch._id]
                                    }));
                                  } else {
                                    setAnnouncementData(prev => ({
                                      ...prev,
                                      targetBatches: prev.targetBatches.filter(b => b !== batch._id)
                                    }));
                                  }
                                }}
                              />
                              <span className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                <HiCollection className="text-green-500" />
                                <span>{batch.name} ({batch.students?.length || 0} students)</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-8 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <MdAnnouncement />
                          <span>{editingAnnouncement ? 'Update Announcement' : 'Create Announcement'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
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

        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default AnnouncementManagement;
