import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import courseApi from '../../api/courseApi';
import {
  FaSearch,
  FaFilter,
  FaGraduationCap,
  FaBookOpen,
  FaUsers,
  FaLayerGroup,
  FaCode,
  FaDatabase,
  FaDesktop,
  FaCog,
  FaChartLine,
  FaGlobe,
  FaArrowLeft,
  FaArrowRight,
  FaHome,
  FaPlay,
  FaUserGraduate,
  FaClock,
  FaStar,
  FaChevronDown,
  FaEraser
} from 'react-icons/fa';
import {
  MdFilterList,
  MdSchool,
  MdCategory,
  MdTrendingUp,
  MdPeople
} from 'react-icons/md';
import {
  HiSparkles,
  HiLightningBolt,
  HiAcademicCap,
  HiBookOpen,
  HiCollection
} from 'react-icons/hi';

const CourseListPage = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    difficulty: '',
    isPublic: true
  });

  useEffect(() => {
    fetchCourses();
  }, [pagination.page, pagination.limit, filters]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await courseApi.getCourses(params);
      if (response.success) {
        setCourses(response.data.courses);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      showError('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const getDifficultyConfig = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': 
        return {
          color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800',
          icon: <HiSparkles className="text-sm" />
        };
      case 'Intermediate': 
        return {
          color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800',
          icon: <HiLightningBolt className="text-sm" />
        };
      case 'Advanced': 
        return {
          color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800',
          icon: <FaGraduationCap className="text-sm" />
        };
      default: 
        return {
          color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600',
          icon: <FaBookOpen className="text-sm" />
        };
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Programming': return <FaCode className="text-blue-500" />;
      case 'Data Structures': return <FaLayerGroup className="text-purple-500" />;
      case 'Algorithms': return <FaChartLine className="text-green-500" />;
      case 'System Design': return <FaCog className="text-orange-500" />;
      case 'Database': return <FaDatabase className="text-red-500" />;
      case 'Web Development': return <FaGlobe className="text-teal-500" />;
      default: return <FaBookOpen className="text-gray-500" />;
    }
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
                <HiAcademicCap className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Courses
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiBookOpen className="text-purple-500" />
                  <span>Discover and learn with our comprehensive course library</span>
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
                <span>Search Courses</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 pl-10"
                  placeholder="Search courses..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
              </div>
            </div>
            
            {/* Category Filter */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <MdCategory className="text-blue-500" />
                <span>Category</span>
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  style={{ backgroundImage: 'none' }}
                >
                  <option value="" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">All Categories</option>
                  <option value="Programming" className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">💻 Programming</option>
                  <option value="Data Structures" className="bg-purple-50 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300">🏗️ Data Structures</option>
                  <option value="Algorithms" className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">⚡ Algorithms</option>
                  <option value="System Design" className="bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300">🏛️ System Design</option>
                  <option value="Database" className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300">🗃️ Database</option>
                  <option value="Web Development" className="bg-teal-50 dark:bg-teal-900/20 text-teal-800 dark:text-teal-300">🌐 Web Development</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
              </div>
            </div>
            
            {/* Difficulty Filter */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <MdSchool className="text-yellow-500" />
                <span>Difficulty</span>
              </label>
              <div className="relative">
                <select
                  className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none pr-10"
                  value={filters.difficulty}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  style={{ backgroundImage: 'none' }}
                >
                  <option value="" className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white">All Levels</option>
                  <option value="Beginner" className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">🌱 Beginner</option>
                  <option value="Intermediate" className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300">⚡ Intermediate</option>
                  <option value="Advanced" className="bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300">🚀 Advanced</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
              </div>
            </div>
            
            {/* Per Page */}
            <div className="group">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                <HiCollection className="text-green-500" />
                <span>View</span>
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
                  style={{ backgroundImage: 'none' }}
                >
                  <option value={12} className="bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">📚 12 per page</option>
                  <option value={24} className="bg-purple-50 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300">📖 24 per page</option>
                  <option value={48} className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300">📑 48 per page</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-sm" />
              </div>
            </div>
          </div>

          {/* Enhanced Active Filters Summary */}
          {(filters.search || filters.category || filters.difficulty) && (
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
                {filters.category && (
                  <span className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium border border-blue-200 dark:border-blue-800">
                    <MdCategory className="mr-2 text-xs" />
                    {filters.category}
                  </span>
                )}
                {filters.difficulty && (
                  <span className="inline-flex items-center px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded-full text-sm font-medium border border-yellow-200 dark:border-yellow-800">
                    <MdSchool className="mr-2 text-xs" />
                    {filters.difficulty}
                  </span>
                )}
                <button
                  onClick={() => {
                    setFilters({ search: '', category: '', difficulty: '', isPublic: true });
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

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 dark:border-gray-700/30 p-6 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="bg-gray-300 dark:bg-gray-700 rounded-xl h-48 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3"></div>
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <HiAcademicCap className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No courses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Try adjusting your search filters to discover amazing courses.
            </p>
            {(filters.search || filters.category || filters.difficulty) && (
              <button
                onClick={() => {
                  setFilters({ search: '', category: '', difficulty: '', isPublic: true });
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {courses.map((course, index) => {
                const difficultyConfig = getDifficultyConfig(course.difficulty);
                
                return (
                  <div
                    key={course._id}
                    className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer border border-white/30 dark:border-gray-700/30 overflow-hidden transform hover:-translate-y-2 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onClick={() => window.location.href = `/courses/${course._id}`}
                  >
                    <div className="relative mb-4">
                      <img
                        src={course.coverImage?.url || '/course-placeholder.png'}
                        alt={course.title}
                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDQwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNzUgNzVMMjI1IDEyNUgxMjVMMTc1IDc1WiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4K';
                        }}
                      />
                      <div className="absolute top-3 right-3">
                        <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold ${difficultyConfig.color} shadow-sm`}>
                          {difficultyConfig.icon}
                          <span>{course.difficulty}</span>
                        </span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="p-3 bg-white/90 rounded-full shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300">
                          <FaPlay className="text-purple-600 text-lg" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                        {course.description}
                      </p>
                      
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <span className="flex items-center space-x-1">
                          <FaLayerGroup className="text-blue-500" />
                          <span>{course.sections?.length || 0} sections</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <FaUsers className="text-green-500" />
                          <span>{course.students?.length || 0} students</span>
                        </span>
                      </div>
                      
                      {course.category && (
                        <div className="mb-4">
                          <span className="inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium border border-blue-200 dark:border-blue-800">
                            {getCategoryIcon(course.category)}
                            <span>{course.category}</span>
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {course.instructors?.slice(0, 2).map((instructor) => (
                            <div key={instructor._id} className="relative group">
                              <img
                                src={instructor.avatar?.url || '/default-avatar.png'}
                                alt={instructor.name}
                                className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-700 shadow-sm group-hover:scale-110 transition-transform"
                                onError={(e) => {
                                  e.target.src = '/default-avatar.png';
                                }}
                              />
                              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                                {instructor.name}
                              </div>
                            </div>
                          ))}
                          {course.instructors?.length > 2 && (
                            <div className="flex items-center justify-center w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full text-xs font-semibold text-gray-600 dark:text-gray-400">
                              +{course.instructors.length - 2}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <FaStar className="text-yellow-500 text-sm" />
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {(Math.random() * 2 + 3).toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Enhanced Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center animate-fade-in-up">
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-2">
                  <nav className="relative z-0 inline-flex rounded-xl shadow-sm -space-x-px">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      disabled={pagination.page <= 1}
                      className="relative inline-flex items-center px-4 py-2 rounded-l-xl border-0 bg-transparent text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-700/50 disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
                    >
                      <FaArrowLeft className="mr-2" />
                      Previous
                    </button>
                    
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
                              : 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 hover:scale-105'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={pagination.page >= pagination.pages}
                      className="relative inline-flex items-center px-4 py-2 rounded-r-xl border-0 bg-transparent text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-700/50 disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
                    >
                      Next
                      <FaArrowRight className="ml-2" />
                    </button>
                  </nav>
                </div>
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

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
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

export default CourseListPage;
