import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import problemApi from '../../api/problemApi';
import {
  FaSearch,
  FaFilter,
  FaTags,
  FaCode,
  FaBolt,
  FaFire,
  FaClock,
  FaChartLine,
  FaTrophy,
  FaPuzzlePiece,
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaTimes,
  FaPlayCircle,
  FaSpinner,
  FaStar,
  FaEye,
  FaUsers,
  FaHome,
  FaLayerGroup,
  FaEraser,
  FaChevronDown
} from 'react-icons/fa';
import {
  MdTrendingUp,
  MdTrendingDown,
  MdError,
  MdHourglassEmpty,
  MdMemory,
  MdSpeed,
  MdCheckCircle,
  MdCancel,
  MdRefresh,
  MdFilterList
} from 'react-icons/md';
import {
  HiSparkles,
  HiLightningBolt,
  HiPuzzle,
  HiAcademicCap,
  HiChartBar,
  HiClock
} from 'react-icons/hi';

const ProblemListPage = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSubmissions, setUserSubmissions] = useState({});
  const [submissionCounts, setSubmissionCounts] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    search: '',
    difficulty: '',
    tags: ''
  });

  useEffect(() => {
    fetchProblems();
  }, [pagination.page, pagination.limit, filters]);

  useEffect(() => {
    if (problems.length > 0 && user) {
      fetchUserSubmissions();
    }
  }, [problems, user]);

  // Enhanced fetchProblems with proper tag handling
  const fetchProblems = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };

      // Process tags filter - split comma-separated string into array
      if (params.tags && typeof params.tags === 'string') {
        const tagsArray = params.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0);
        
        if (tagsArray.length > 0) {
          params.tags = tagsArray;
        } else {
          delete params.tags;
        }
      }
      
      // Remove other empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      console.log('🔍 Fetching problems with processed params:', params);
      
      if (params.tags) {
        console.log('🏷️ Tags being sent to API:', params.tags);
      }
      
      const response = await problemApi.getProblems(params);
      
      if (response.success) {
        console.log('📊 Received problems:', response.data.problems.length);
        
        if (response.data.problems.length > 0) {
          console.log('🔍 First problem structure:', {
            title: response.data.problems[0].title,
            tags: response.data.problems.tags,
            totalSubmissions: response.data.problems.totalSubmissions,
            successRate: response.data.problems.successRate
          });
        }
        
        setProblems(response.data.problems);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('❌ Error fetching problems:', error);
      showError('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSubmissions = async () => {
    if (!user) return;
    
    try {
      const problemIds = problems.map(p => p._id);
      console.log('📋 Fetching user submissions for problems:', problemIds.length);
      
      const response = await problemApi.getUserSubmissionsByProblems(problemIds);
      
      if (response.success) {
        console.log('✅ Received user submissions:', response.data);
        setUserSubmissions(response.data.submissions || {});
        setSubmissionCounts(response.data.submissionCounts || {});
        
        console.log('📈 User Submission counts:', response.data.submissionCounts);
      }
    } catch (error) {
      console.error('❌ Failed to fetch user submissions:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleTagChange = (value) => {
    const processedValue = value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)
      .join(', ');
    
    handleFilterChange('tags', value);
  };

  const getProcessedTags = () => {
    if (!filters.tags) return [];
    return filters.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
  };

  const getDifficultyConfig = (difficulty) => {
    switch (difficulty) {
      case 'Easy': 
        return {
          color: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800',
          icon: <HiSparkles className="text-sm" />,
          bgGradient: 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20'
        };
      case 'Medium': 
        return {
          color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800',
          icon: <HiLightningBolt className="text-sm" />,
          bgGradient: 'from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20'
        };
      case 'Hard': 
        return {
          color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800',
          icon: <FaFire className="text-sm" />,
          bgGradient: 'from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20'
        };
      default: 
        return {
          color: 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600',
          icon: <FaPuzzlePiece className="text-sm" />,
          bgGradient: 'from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20'
        };
    }
  };

  const getSuccessRateConfig = (rate) => {
    if (rate >= 70) return {
      color: 'text-green-600 dark:text-green-400',
      icon: <MdTrendingUp className="text-sm" />,
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    };
    if (rate >= 40) return {
      color: 'text-yellow-600 dark:text-yellow-400',
      icon: <MdTrendingUp className="text-sm" />,
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20'
    };
    return {
      color: 'text-red-600 dark:text-red-400',
      icon: <MdTrendingDown className="text-sm" />,
      bgColor: 'bg-red-50 dark:bg-red-900/20'
    };
  };

  const getSubmissionStatus = (problemId) => {
    const submission = userSubmissions[problemId];

    if (!submission) {
      return {
        status: 'Not Attempted',
        color: 'bg-gray-400 dark:bg-gray-600',
        icon: <FaPlayCircle className="text-white" />,
        textColor: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-50 dark:bg-gray-900/20',
        borderColor: 'border-gray-200 dark:border-gray-700'
      };
    }

    if (user?.solvedProblems?.includes(problemId)) {
      return {
        status: 'Solved',
        color: 'bg-green-500 dark:bg-green-600',
        icon: <FaCheck className="text-white" />,
        textColor: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-50 dark:bg-green-900/20',
        borderColor: 'border-green-200 dark:border-green-700'
      };
    }

    switch (submission.verdict) {
      case 'Accepted':
        return {
          status: 'Solved',
          color: 'bg-green-500 dark:bg-green-600',
          icon: <MdCheckCircle className="text-white" />,
          textColor: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          borderColor: 'border-green-200 dark:border-green-700'
        };
      case 'Wrong Answer':
        return {
          status: 'Wrong Answer',
          color: 'bg-red-500 dark:bg-red-600',
          icon: <MdCancel className="text-white" />,
          textColor: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-700'
        };
      case 'Time Limit Exceeded':
        return {
          status: 'Time Limit',
          color: 'bg-orange-500 dark:bg-orange-600',
          icon: <MdSpeed className="text-white" />,
          textColor: 'text-orange-600 dark:text-orange-400',
          bgColor: 'bg-orange-50 dark:bg-orange-900/20',
          borderColor: 'border-orange-200 dark:border-orange-700'
        };
      case 'Pending':
        return {
          status: 'Running',
          color: 'bg-blue-500 dark:bg-blue-600',
          icon: <MdRefresh className="text-white animate-spin" />,
          textColor: 'text-blue-600 dark:text-blue-400',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20',
          borderColor: 'border-blue-200 dark:border-blue-700'
        };
      default:
        return {
          status: 'Attempted',
          color: 'bg-yellow-500 dark:bg-yellow-600',
          icon: <MdHourglassEmpty className="text-white" />,
          textColor: 'text-yellow-600 dark:text-yellow-400',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
          borderColor: 'border-yellow-200 dark:border-yellow-700'
        };
    }
  };

  const getUserSubmissionCount = (problemId) => {
    return submissionCounts[problemId] || 0;
  };

  const getTotalSubmissionCount = (problem) => {
    return problem.totalSubmissions || 0;
  };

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
                <HiPuzzle className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Problems
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiAcademicCap className="text-purple-500" />
                  <span>Challenge yourself and improve your coding skills</span>
                </p>
              </div>
            </div>
            
            {/* Enhanced Back Button */}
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

        {/* Enhanced Filters Section */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-slide-in-up">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl">
              <MdFilterList className="text-xl text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Search Input */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <FaSearch className="text-purple-500" />
                <span>Search Problems</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 pl-10"
                  placeholder="Search by title..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
              </div>
            </div>
            
            {/* Difficulty Filter - Enhanced with colors */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <FaBolt className="text-yellow-500" />
                <span>Difficulty</span>
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                  value={filters.difficulty}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  style={{
                    backgroundImage: 'none'
                  }}
                >
                  <option value="" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">All Difficulties</option>
                  <option value="Easy" className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">🟢 Easy</option>
                  <option value="Medium" className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300">🟡 Medium</option>
                  <option value="Hard" className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300">🔴 Hard</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
              </div>
            </div>
            
            {/* Tags Input */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <FaTags className="text-blue-500" />
                <span>Tags</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 pl-10"
                  placeholder="arrays, dp, graphs..."
                  value={filters.tags}
                  onChange={(e) => handleFilterChange('tags', e.target.value)}
                />
                <FaTags className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              {getProcessedTags().length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {getProcessedTags().map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800 font-medium animate-bounce-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            
            {/* Per Page - Enhanced with colors */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <FaLayerGroup className="text-green-500" />
                <span>Per Page</span>
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                  value={pagination.limit}
                  onChange={(e) => setPagination(prev => ({ 
                    ...prev, 
                    limit: parseInt(e.target.value),
                    page: 1 
                  }))}
                  style={{
                    backgroundImage: 'none'
                  }}
                >
                  <option value={10} className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">📄 10 per page</option>
                  <option value={20} className="bg-purple-50 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300">📃 20 per page</option>
                  <option value={50} className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">📑 50 per page</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
              </div>
            </div>
          </div>

          {/* Enhanced Active Filters Summary */}
          {(filters.search || filters.difficulty || getProcessedTags().length > 0) && (
            <div className="mt-6 pt-6 border-t border-gray-200/50 dark:border-gray-700/50 animate-fade-in">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                  <FaFilter className="text-purple-500" />
                  <span>Active filters:</span>
                </span>
                {filters.search && (
                  <span className="inline-flex items-center px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium border border-purple-200 dark:border-purple-800">
                    <FaSearch className="mr-2 text-xs" />
                    Search: "{filters.search}"
                  </span>
                )}
                {filters.difficulty && (
                  <span className="inline-flex items-center px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded-full text-sm font-medium border border-yellow-200 dark:border-yellow-800">
                    <FaBolt className="mr-2 text-xs" />
                    {filters.difficulty}
                  </span>
                )}
                {getProcessedTags().length > 0 && (
                  <span className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium border border-blue-200 dark:border-blue-800">
                    <FaTags className="mr-2 text-xs" />
                    Tags: {getProcessedTags().join(', ')}
                  </span>
                )}
                <button
                  onClick={() => {
                    setFilters({ search: '', difficulty: '', tags: '' });
                    setPagination(prev => ({ ...prev, page: 1 }));
                  }}
                  className="inline-flex items-center px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-xl text-sm font-medium transition-all duration-200 border border-red-200 dark:border-red-800 transform hover:scale-105"
                >
                  <FaEraser className="mr-2 text-xs" />
                  Clear all
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Problems Table */}
        {loading ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-8 animate-pulse">
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg w-32"></div>
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg flex-1"></div>
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg w-24"></div>
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg w-20"></div>
              </div>
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-8"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded flex-1"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-20"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-16"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-12"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-16"></div>
                </div>
              ))}
            </div>
          </div>
        ) : problems.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <HiPuzzle className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No problems found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Try adjusting your search filters to discover amazing coding challenges.
            </p>
            {(filters.search || filters.difficulty || getProcessedTags().length > 0) && (
              <button
                onClick={() => {
                  setFilters({ search: '', difficulty: '', tags: '' });
                  setPagination(prev => ({ ...prev, page: 1 }));
                }}
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-transparent text-lg font-bold rounded-2xl text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaEraser className="mr-3" />
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 overflow-hidden animate-slide-in-up">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <span>#</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <FaPuzzlePiece className="text-purple-500" />
                          <span>Problem</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <FaBolt className="text-yellow-500" />
                          <span>Difficulty</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <HiChartBar className="text-green-500" />
                          <span>Success Rate</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <FaStar className="text-yellow-500" />
                          <span>XP Reward</span>
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <FaCheck className="text-blue-500" />
                          <span>Status</span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200/50 dark:divide-gray-700/50">
                    {problems.map((problem, index) => {
                      const statusInfo = getSubmissionStatus(problem._id);
                      const userSubmissionCount = getUserSubmissionCount(problem._id);
                      const totalSubmissionCount = getTotalSubmissionCount(problem);
                      const difficultyConfig = getDifficultyConfig(problem.difficulty);
                      const successRateConfig = getSuccessRateConfig(problem.successRate || 0);
                      
                      return (
                        <tr 
                          key={problem._id} 
                          className="group hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-blue-50/50 dark:hover:from-purple-900/10 dark:hover:to-blue-900/10 cursor-pointer transition-all duration-300 animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.05}s` }}
                          onClick={() => window.location.href = `/problems/${problem._id}`}
                        >
                          <td className="px-6 py-6 whitespace-nowrap">
                            <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-lg font-bold text-purple-600 dark:text-purple-400">
                              {((pagination.page - 1) * pagination.limit) + index + 1}
                            </div>
                          </td>
                          <td className="px-6 py-6">
                            <div className="space-y-2">
                              <div className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-lg">
                                {problem.title}
                              </div>
                              {problem.tags && problem.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {problem.tags.slice(0, 3).map((tag, tagIndex) => (
                                    <span
                                      key={tag}
                                      className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-lg border border-blue-200 dark:border-blue-800 font-medium"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                  {problem.tags.length > 3 && (
                                    <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                                      +{problem.tags.length - 3} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-6 whitespace-nowrap">
                            <div className={`inline-flex items-center space-x-2 px-3 py-2 text-sm font-bold rounded-xl ${difficultyConfig.color}`}>
                              {difficultyConfig.icon}
                              <span>{problem.difficulty}</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 whitespace-nowrap">
                            <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-xl ${successRateConfig.bgColor}`}>
                              {successRateConfig.icon}
                              <div>
                                <div className={`text-sm font-bold ${successRateConfig.color}`}>
                                  {(problem.successRate || 0).toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-1">
                                  <FaUsers className="text-xs" />
                                  <span>{totalSubmissionCount} submission{totalSubmissionCount !== 1 ? 's' : ''}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-6 whitespace-nowrap">
                            <div className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 text-yellow-800 dark:text-yellow-300 text-sm font-bold rounded-xl border border-yellow-200 dark:border-yellow-800 shadow-sm">
                              <FaStar className="mr-2 text-yellow-500 animate-pulse" />
                              <span>{problem.xpReward || 0} XP</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 whitespace-nowrap">
                            <div className={`inline-flex items-center space-x-3 px-4 py-2 rounded-xl ${statusInfo.bgColor} ${statusInfo.borderColor} border`}>
                              <div className={`w-4 h-4 rounded-full ${statusInfo.color} flex items-center justify-center shadow-sm`}>
                                {statusInfo.icon}
                              </div>
                              <div>
                                <div className={`text-sm font-bold ${statusInfo.textColor}`}>
                                  {statusInfo.status}
                                </div>
                                {userSubmissionCount > 0 && (
                                  <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center space-x-1">
                                    <FaEye className="text-xs" />
                                    <span>{userSubmissionCount} attempt{userSubmissionCount !== 1 ? 's' : ''}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Enhanced Pagination */}
              {pagination.pages > 1 && (
                <div className="bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10 px-6 py-4 flex items-center justify-between border-t border-gray-200/50 dark:border-gray-700/50">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      disabled={pagination.page <= 1}
                      className="inline-flex items-center px-4 py-2 border border-gray-300/50 dark:border-gray-600/50 text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white/50 dark:bg-gray-700/50 hover:bg-white dark:hover:bg-gray-700 disabled:opacity-50 transition-all duration-300"
                    >
                      <FaArrowLeft className="mr-2" />
                      Previous
                    </button>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={pagination.page >= pagination.pages}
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
                          {((pagination.page - 1) * pagination.limit) + 1}
                        </span>{' '}
                        to{' '}
                        <span className="font-bold text-purple-600 dark:text-purple-400">
                          {Math.min(pagination.page * pagination.limit, pagination.total)}
                        </span>{' '}
                        of{' '}
                        <span className="font-bold text-purple-600 dark:text-purple-400">{pagination.total}</span>{' '}
                        problems
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-2xl shadow-lg -space-x-px">
                        {Array.from({ length: Math.min(pagination.pages, 10) }, (_, i) => {
                          const page = i + 1;
                          const isActive = page === pagination.page;
                          return (
                            <button
                              key={page}
                              onClick={() => setPagination(prev => ({ ...prev, page }))}
                              className={`relative inline-flex items-center px-4 py-2 text-sm font-bold transition-all duration-300 ${
                                isActive
                                  ? 'z-10 bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg transform scale-110'
                                  : 'bg-white/70 dark:bg-gray-800/70 border border-gray-300/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:scale-105'
                              } ${
                                i === 0 ? 'rounded-l-2xl' : i === Math.min(pagination.pages, 10) - 1 ? 'rounded-r-2xl' : ''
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
              )}
            </div>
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

        /* Custom styles for colored dropdown options */
        select option {
          padding: 8px 12px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default ProblemListPage;
