import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import noteApi from '../../api/noteApi';
import {
  FaStickyNote,
  FaTags,
  FaPalette,
  FaEdit,
  FaTrash,
  FaSearch,
  FaFilter,
  FaChevronLeft,
  FaChevronRight,
  FaCalendarAlt,
  FaClock,
  FaEye,
  FaBookmark,
  FaCode,
  FaStar,
  FaArrowRight,
  FaPlus,
  FaSort,
  FaList,
  FaThLarge,
  FaBrain 
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiTrendingUp,
  HiCollection,
  HiDocumentText,
  HiColorSwatch,
  HiTag,
  HiClock,
  HiPuzzle,
  HiAcademicCap,
  HiChartBar,
  HiBookOpen,
  
} from 'react-icons/hi';
import {
  MdNotes,
  MdLabel,
  MdEdit,
  MdDelete,
  MdVisibility,
  MdViewModule,
  MdFilterList
} from 'react-icons/md';

const AllNotesPage = () => {
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();
  
  const [notes, setNotes] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    search: '',
    tags: '',
    color: ''
  });

  // Enhanced colors with violet theme
  const colors = [
    { 
      name: 'All Colors', 
      value: '', 
      bg: 'bg-gray-100 dark:bg-gray-800', 
      border: 'border-gray-300 dark:border-gray-600',
      icon: <HiColorSwatch />,
      gradient: 'from-gray-400 to-gray-600'
    },
    { 
      name: 'Violet', 
      value: 'violet', 
      bg: 'bg-violet-100 dark:bg-violet-900/20', 
      border: 'border-violet-300 dark:border-violet-600',
      icon: <HiSparkles />,
      gradient: 'from-violet-500 to-purple-600'
    },
    { 
      name: 'Purple', 
      value: 'purple', 
      bg: 'bg-purple-100 dark:bg-purple-900/20', 
      border: 'border-purple-300 dark:border-purple-600',
      icon: <FaBrain  />,
      gradient: 'from-purple-500 to-indigo-600'
    },
    { 
      name: 'Blue', 
      value: 'blue', 
      bg: 'bg-blue-100 dark:bg-blue-900/20', 
      border: 'border-blue-300 dark:border-blue-600',
      icon: <HiLightningBolt />,
      gradient: 'from-blue-500 to-cyan-600'
    },
    { 
      name: 'Green', 
      value: 'green', 
      bg: 'bg-green-100 dark:bg-green-900/20', 
      border: 'border-green-300 dark:border-green-600',
      icon: <FaCode />,
      gradient: 'from-green-500 to-emerald-600'
    },
    { 
      name: 'Yellow', 
      value: 'yellow', 
      bg: 'bg-yellow-100 dark:bg-yellow-900/20', 
      border: 'border-yellow-300 dark:border-yellow-600',
      icon: <HiLightningBolt />,
      gradient: 'from-yellow-500 to-orange-600'
    },
    { 
      name: 'Pink', 
      value: 'pink', 
      bg: 'bg-pink-100 dark:bg-pink-900/20', 
      border: 'border-pink-300 dark:border-pink-600',
      icon: <FaBookmark />,
      gradient: 'from-pink-500 to-rose-600'
    },
    { 
      name: 'Orange', 
      value: 'orange', 
      bg: 'bg-orange-100 dark:bg-orange-900/20', 
      border: 'border-orange-300 dark:border-orange-600',
      icon: <HiAcademicCap />,
      gradient: 'from-orange-500 to-red-600'
    }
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
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key];
        }
      });

      const [notesResponse, statsResponse] = await Promise.all([
        noteApi.getUserNotes(params),
        noteApi.getNotesStats()
      ]);

      if (notesResponse.success) {
        setNotes(notesResponse.data.notes);
        setPagination(notesResponse.data.pagination);
      }

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      showError('Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      const response = await noteApi.deleteNote(noteId);
      if (response.success) {
        showSuccess('Note deleted successfully!');
        fetchData(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to delete note');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const getColorClass = (color) => {
    const colorObj = colors.find(c => c.value === color);
    return colorObj ? `${colorObj.bg} ${colorObj.border}` : 'bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-600';
  };

  const getColorIcon = (color) => {
    const colorObj = colors.find(c => c.value === color);
    return colorObj ? colorObj.icon : <HiDocumentText />;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 dark:text-green-400';
      case 'Medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'Hard': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getDifficultyBg = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Hard': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (loading && !stats) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse space-y-8">
          <div className="bg-gradient-to-r from-violet-200 to-purple-200 dark:from-violet-800 dark:to-purple-800 h-12 rounded-2xl"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 rounded-3xl p-8 border border-violet-200 dark:border-violet-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-2xl shadow-2xl">
              <MdNotes className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                My Notes
              </h1>
              <p className="text-violet-700 dark:text-violet-300 mt-2 flex items-center space-x-2">
                <HiCollection className="text-lg" />
                <span>Organize and review your problem-solving notes</span>
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <a
              href="/problems"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <FaPlus />
              <span>New Note</span>
            </a>
          </div>
        </div>
      </div>

      {/* Enhanced Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-violet-100 dark:border-violet-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-violet-500 to-purple-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaStickyNote className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Total Notes</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.totalNotes}</div>
                  <HiTrendingUp className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
              <div className="flex items-center justify-between text-xs text-violet-700 dark:text-violet-300">
                <span>Knowledge Base</span>
                <span className="font-semibold">Growing</span>
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-green-100 dark:border-green-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaTags className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Unique Tags</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.topTags?.length || 0}</div>
                  <HiTag className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
              <div className="flex items-center justify-between text-xs text-green-700 dark:text-green-300">
                <span>Organization</span>
                <span className="font-semibold">Excellent</span>
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-blue-100 dark:border-blue-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaPalette className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Color Categories</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.colorStats?.length || 0}</div>
                  <HiColorSwatch className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
              <div className="flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
                <span>Visual System</span>
                <span className="font-semibold">Active</span>
              </div>
            </div>
          </div>

          <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-orange-100 dark:border-orange-800 overflow-hidden">
            <div className="p-6 bg-gradient-to-br from-orange-500 to-red-600">
              <div className="flex items-center justify-between text-white">
                <div>
                  <FaClock className="text-3xl mb-2 opacity-80" />
                  <div className="text-xs font-medium opacity-90">Recent Notes</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">
                    {notes.filter(note => new Date(note.updatedAt) > new Date(Date.now() - 7*24*60*60*1000)).length}
                  </div>
                  <HiClock className="text-xl opacity-80 ml-auto" />
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
              <div className="flex items-center justify-between text-xs text-orange-700 dark:text-orange-300">
                <span>This Week</span>
                <span className="font-semibold">Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Top Tags */}
      {stats && stats.topTags && stats.topTags.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
                <FaTags className="text-xl text-white" />
              </div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                Popular Tags
              </h2>
            </div>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap gap-3">
              {stats.topTags.slice(0, 10).map((tag) => (
                <button
                  key={tag._id}
                  onClick={() => handleFilterChange('tags', tag._id)}
                  className="group inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-violet-100 to-purple-100 hover:from-violet-200 hover:to-purple-200 dark:from-violet-900/30 dark:to-purple-900/30 dark:hover:from-violet-800/50 dark:hover:to-purple-800/50 text-violet-800 dark:text-violet-200 rounded-xl border border-violet-200 dark:border-violet-700 transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5"
                >
                  <HiTag className="text-sm" />
                  <span className="font-medium">#{tag._id}</span>
                  <span className="bg-violet-200 dark:bg-violet-800 text-violet-700 dark:text-violet-200 px-2 py-0.5 rounded-full text-xs font-bold">
                    {tag.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border-b border-violet-100 dark:border-violet-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-lg">
              <MdFilterList className="text-xl text-white" />
            </div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Filter & Search
            </h2>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <FaSearch />
                <span>Search Notes</span>
              </label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                  placeholder="Search in titles and content..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <FaTags />
                <span>Filter by Tags</span>
              </label>
              <div className="relative">
                <HiTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200"
                  placeholder="Enter tag names..."
                  value={filters.tags}
                  onChange={(e) => handleFilterChange('tags', e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <FaPalette />
                <span>Color Theme</span>
              </label>
              <div className="relative">
                <HiColorSwatch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                  value={filters.color}
                  onChange={(e) => handleFilterChange('color', e.target.value)}
                >
                  {colors.map((color) => (
                    <option key={color.value} value={color.value}>
                      {color.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <MdViewModule />
                <span>Items per Page</span>
              </label>
              <div className="relative">
                <FaList className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 appearance-none cursor-pointer"
                  value={pagination.limit}
                  onChange={(e) => setPagination(prev => ({ 
                    ...prev, 
                    limit: parseInt(e.target.value),
                    page: 1 
                  }))}
                >
                  <option value={6}>6 per page</option>
                  <option value={12}>12 per page</option>
                  <option value={24}>24 per page</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Notes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-2xl h-80"></div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="text-center py-16">
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-3xl p-12 border border-violet-200 dark:border-violet-800">
            <div className="relative inline-block mb-6">
              <HiDocumentText className="text-8xl text-violet-300 dark:text-violet-600" />
              <HiSparkles className="absolute -top-2 -right-2 text-3xl text-violet-500 animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold text-violet-900 dark:text-violet-100 mb-3">
              No notes found
            </h3>
            <p className="text-violet-700 dark:text-violet-300 mb-8 max-w-md mx-auto">
              Start taking notes while solving problems to build your knowledge base and see them here.
            </p>
            <a 
              href="/problems" 
              className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-bold shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
            >
              <HiPuzzle />
              <span>Browse Problems</span>
              <FaArrowRight />
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <div
                key={note._id}
                className={`group rounded-2xl shadow-xl hover:shadow-2xl border-2 ${getColorClass(note.color)} overflow-hidden transition-all duration-300 transform hover:-translate-y-2`}
              >
                {/* Enhanced Note Header */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center space-x-2">
                        <div className={`p-2 bg-gradient-to-r ${colors.find(c => c.value === note.color)?.gradient || 'from-gray-400 to-gray-600'} rounded-lg text-white`}>
                          {getColorIcon(note.color)}
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-white line-clamp-2 flex-1">
                          {note.title || 'Untitled Note'}
                        </h3>
                      </div>
                      {note.problemId && (
                        <div className="space-y-2">
                          <a
                            href={`/problems/${note.problemId._id}`}
                            className="group/problem inline-flex items-center space-x-2 text-sm text-violet-600 hover:text-violet-800 dark:text-violet-400 dark:hover:text-violet-200 transition-colors"
                          >
                            <HiPuzzle className="group-hover/problem:animate-bounce" />
                            <span className="font-medium">{note.problemId.title}</span>
                          </a>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyBg(note.problemId.difficulty)}`}>
                            {note.problemId.difficulty}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a
                        href={`/problems/${note.problemId?._id}/notes`}
                        className="p-2 text-violet-600 hover:text-violet-800 dark:text-violet-400 dark:hover:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/20 rounded-lg transition-all"
                        title="Edit note"
                      >
                        <MdEdit className="text-lg" />
                      </a>
                      <button
                        onClick={() => handleDeleteNote(note._id)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-all"
                        title="Delete note"
                      >
                        <MdDelete className="text-lg" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Enhanced Note Content */}
                <div className="p-6 space-y-4">
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed line-clamp-6">
                    {note.content}
                  </p>
                  
                  {/* Enhanced Tags */}
                  {note.tags && note.tags.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {note.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center space-x-1 bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/50 dark:to-purple-900/50 text-violet-800 dark:text-violet-200 px-3 py-1 rounded-full text-xs font-medium border border-violet-200 dark:border-violet-700"
                          >
                            <HiTag className="text-xs" />
                            <span>#{tag}</span>
                          </span>
                        ))}
                        {note.tags.length > 3 && (
                          <span className="inline-flex items-center space-x-1 text-xs text-violet-600 dark:text-violet-400 font-medium">
                            <FaPlus className="text-xs" />
                            <span>{note.tags.length - 3} more</span>
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                      <FaCalendarAlt />
                      <span>Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MdVisibility className="text-sm text-violet-500" />
                      <span className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                        {note.isPrivate ? 'Private' : 'Public'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Enhanced Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center">
              <nav className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-violet-100 dark:border-violet-800 p-2">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page <= 1}
                    className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <FaChevronLeft />
                    <span>Previous</span>
                  </button>
                  
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => setPagination(prev => ({ ...prev, page }))}
                          className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                            page === pagination.page
                              ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg'
                              : 'text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page >= pagination.pages}
                    className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <span>Next</span>
                    <FaChevronRight />
                  </button>
                </div>
              </nav>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AllNotesPage;
