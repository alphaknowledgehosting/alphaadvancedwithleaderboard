// src/pages/admin/SectionManagement.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import courseApi from '../../api/courseApi';
import sectionApi from '../../api/sectionApi';

import {
  FaBook, FaPlus, FaEdit, FaTrash, FaEye, FaUsers, FaClock,
  FaHome, FaArrowLeft, FaArrowRight, FaArrowUp, FaArrowDown,
  FaGraduationCap, FaChevronDown, FaCode, FaPuzzlePiece,
  FaStar, FaCheck, FaTimes, FaExclamationTriangle, FaBars,
  FaLayerGroup, FaChevronRight, FaTasks, FaBookOpen
} from 'react-icons/fa';
import {
  MdAdd, MdEdit, MdDelete, MdVisibility, MdReorder,
  MdAccessTime, MdCategory, MdLightbulb, MdSpeed, MdMemory,
  MdClose, MdKeyboardArrowUp, MdKeyboardArrowDown, MdSettings,
  MdViewList, MdLibraryBooks, MdQuiz
} from 'react-icons/md';
import {
  HiSparkles, HiLightningBolt, HiPuzzle, HiAcademicCap,
  HiChartBar, HiClock, HiBookOpen, HiCollection, HiViewList,
  HiChevronUp, HiChevronDown
} from 'react-icons/hi';

const SectionManagement = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [courseNotFound, setCourseNotFound] = useState(false);
  
  const [sectionData, setSectionData] = useState({
    title: '',
    description: '',
    order: 0,
    estimatedDuration: ''
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchData();
    }
  }, [courseId]);

  const fetchData = async () => {
    setLoading(true);
    setCourseNotFound(false);
    try {
      const [courseResponse, sectionsResponse] = await Promise.all([
        courseApi.getCourse(courseId),
        sectionApi.getSectionsByCourse(courseId)
      ]);

      if (courseResponse.success) {
        setCourse(courseResponse.data.course);
      } else {
        setCourseNotFound(true);
      }

      if (sectionsResponse.success) {
        setSections(sectionsResponse.data.sections);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.message?.includes('not found') || error.response?.status === 404) {
        setCourseNotFound(true);
      } else {
        showError('Failed to fetch course data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const response = await sectionApi.createSection(courseId, {
        ...sectionData,
        order: sections.length
      });
      
      if (response.success) {
        showSuccess('Section created successfully!');
        setShowCreateModal(false);
        resetSectionData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to create section');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateSection = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const response = await sectionApi.updateSection(editingSection._id, sectionData);
      
      if (response.success) {
        showSuccess('Section updated successfully!');
        setEditingSection(null);
        resetSectionData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to update section');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSection = async (sectionId, sectionTitle) => {
    if (!window.confirm(`Are you sure you want to delete section "${sectionTitle}"? This will also delete all subsections and problems in this section. This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await sectionApi.deleteSection(sectionId);
      if (response.success) {
        showWarning(`Section "${sectionTitle}" has been deleted`);
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete section');
    }
  };

  const handleReorderSections = async (dragIndex, dropIndex) => {
    const reorderedSections = [...sections];
    const draggedSection = reorderedSections[dragIndex];
    
    reorderedSections.splice(dragIndex, 1);
    reorderedSections.splice(dropIndex, 0, draggedSection);
    
    setSections(reorderedSections);

    try {
      const sectionIds = reorderedSections.map(section => section._id);
      await sectionApi.reorderSections(courseId, sectionIds);
      showSuccess('Sections reordered successfully!');
    } catch (error) {
      showError('Failed to reorder sections');
      fetchData();
    }
  };

  const startEdit = (section) => {
    setEditingSection(section);
    setSectionData({
      title: section.title,
      description: section.description || '',
      order: section.order,
      estimatedDuration: section.estimatedDuration || ''
    });
  };

  const resetSectionData = () => {
    setSectionData({
      title: '',
      description: '',
      order: 0,
      estimatedDuration: ''
    });
  };

  const cancelEdit = () => {
    setEditingSection(null);
    setShowCreateModal(false);
    resetSectionData();
  };

  const handleBack = () => {
    navigate(`/admin/courses`);
  };

  if (loading) {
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
                <div key={i} className="h-24 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Enhanced Course Not Found Page
  if (courseNotFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
          <div className="absolute top-0 right-4 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float-delayed"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-cyan-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-float"></div>
        </div>

        <div className="relative max-w-6xl mx-auto p-6">
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <FaGraduationCap className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Course Not Found
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
              The course you're looking for doesn't exist or may have been deleted.
              <br />
              Please check if the course ID is correct or create a new course.
            </p>
            
            <div className="space-y-6">
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => navigate('/admin/courses')}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <FaArrowLeft />
                  <span>Back to Courses</span>
                </button>
                <button
                  onClick={() => navigate('/admin/courses')}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                >
                  <FaPlus />
                  <span>Create New Course</span>
                </button>
              </div>
              
              <div className="bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-blue-900/10 dark:to-cyan-900/10 rounded-2xl p-6 border border-blue-200/50 dark:border-blue-800/50">
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
                    <HiAcademicCap className="text-2xl text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-3 text-lg">
                      Content Organization Structure:
                    </h3>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                      <li className="flex items-center space-x-2">
                        <FaGraduationCap className="text-purple-500" />
                        <span><strong>Course</strong> → Main container for all content</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <HiCollection className="text-blue-500" />
                        <span><strong>Section</strong> → Major topic divisions within a course</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <FaLayerGroup className="text-green-500" />
                        <span><strong>Subsection</strong> → Subtopics within sections (optional)</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <FaPuzzlePiece className="text-orange-500" />
                        <span><strong>Problem</strong> → Individual coding challenges</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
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
          {/* Breadcrumb */}
          <nav className="mb-6">
            <div className="flex items-center space-x-2 text-sm">
              <button 
                onClick={() => navigate('/admin/courses')} 
                className="flex items-center space-x-1 px-3 py-1 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-all duration-300"
              >
                <FaGraduationCap />
                <span>Courses</span>
              </button>
              <FaChevronRight className="text-gray-400" />
              <button 
                onClick={() => navigate(`/admin/courses`)} 
                className="flex items-center space-x-1 px-3 py-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-300"
              >
                <HiBookOpen />
                <span>{course?.title}</span>
              </button>
              <FaChevronRight className="text-gray-400" />
              <span className="flex items-center space-x-1 px-3 py-1 text-gray-900 dark:text-white bg-white/50 dark:bg-gray-800/50 rounded-lg font-medium">
                <HiCollection />
                <span>Sections</span>
              </span>
            </div>
          </nav>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBack}
                className="group flex items-center px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                title="Go back to courses"
              >
                <FaArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" />
              </button>
              
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                  <HiCollection className="text-3xl text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                    Section Management
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                    <HiAcademicCap className="text-purple-500" />
                    <span>Manage sections for "{course?.title}"</span>
                  </p>
                </div>
              </div>
            </div>
            
            <div className="animate-fade-in-right space-x-3 flex">
              <button
                onClick={() => navigate('/admin/courses')}
                className="flex items-center space-x-2 px-6 py-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <MdLibraryBooks />
                <span>All Courses</span>
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                <FaPlus />
                <span>Add Section</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sections List */}
        {sections.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <HiCollection className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No sections yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Create your first section to start organizing course content.
              <br />
              Sections help you structure your course into logical learning modules.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaPlus className="mr-3" />
              Add First Section
            </button>
            
            <div className="mt-8 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10 rounded-2xl p-6 border border-purple-200/50 dark:border-purple-800/50 max-w-2xl mx-auto">
              <div className="text-left">
                <h4 className="font-bold text-purple-900 dark:text-purple-100 mb-4 flex items-center space-x-2">
                  <HiSparkles className="text-purple-500" />
                  <span>Section Organization Tips:</span>
                </h4>
                <ul className="space-y-3">
                  <li className="flex items-start space-x-3">
                    <FaCheck className="text-green-500 mt-1 flex-shrink-0" />
                    <span className="text-purple-800 dark:text-purple-200">Group related topics together (e.g., "Arrays", "Linked Lists", "Trees")</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <FaCheck className="text-green-500 mt-1 flex-shrink-0" />
                    <span className="text-purple-800 dark:text-purple-200">Order sections from basic to advanced concepts</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <FaCheck className="text-green-500 mt-1 flex-shrink-0" />
                    <span className="text-purple-800 dark:text-purple-200">Use clear, descriptive section titles</span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <HiLightningBolt className="text-blue-500 mt-1 flex-shrink-0" />
                    <span className="text-purple-800 dark:text-purple-200">Each section can contain problems directly or use subsections for better organization</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {sections.map((section, index) => (
              <div 
                key={section._id} 
                className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-3xl hover:scale-[1.02] animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    {/* Reorder Controls */}
                    <div className="flex flex-col items-center space-y-1">
                      <button 
                        onClick={() => index > 0 && handleReorderSections(index, index - 1)}
                        disabled={index === 0}
                        className={`p-2 rounded-lg transition-all duration-300 ${
                          index === 0 
                            ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' 
                            : 'text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transform hover:scale-110'
                        }`}
                        title="Move up"
                      >
                        <HiChevronUp />
                      </button>
                      
                      <div className="px-3 py-1 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-800 dark:text-purple-300 rounded-xl font-bold text-sm border border-purple-200 dark:border-purple-800 shadow-sm">
                        {String(index + 1).padStart(2, '0')}
                      </div>
                      
                      <button 
                        onClick={() => index < sections.length - 1 && handleReorderSections(index, index + 1)}
                        disabled={index === sections.length - 1}
                        className={`p-2 rounded-lg transition-all duration-300 ${
                          index === sections.length - 1 
                            ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' 
                            : 'text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transform hover:scale-110'
                        }`}
                        title="Move down"
                      >
                        <HiChevronDown />
                      </button>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {section.title}
                      </h3>
                      {section.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 leading-relaxed">
                          {section.description}
                        </p>
                      )}
                      
                      {/* Stats */}
                      <div className="flex items-center space-x-6 mt-4">
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="p-1 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg">
                            <FaPuzzlePiece className="text-blue-600 dark:text-blue-400" />
                          </div>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{section.problems?.length || 0} problems</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="p-1 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                            <FaLayerGroup className="text-green-600 dark:text-green-400" />
                          </div>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{section.subsections?.length || 0} subsections</span>
                        </div>
                        
                        {section.estimatedDuration && (
                          <div className="flex items-center space-x-2 text-sm">
                            <div className="p-1 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 rounded-lg">
                              <FaClock className="text-orange-600 dark:text-orange-400" />
                            </div>
                            <span className="font-medium text-gray-700 dark:text-gray-300">{section.estimatedDuration}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => navigate(`/courses/${courseId}/sections/${section._id}`)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-500 transition-all duration-300 text-sm"
                      title="View Section"
                    >
                      <MdVisibility />
                      <span>View</span>
                    </button>
                    
                    <button
                      onClick={() => startEdit(section)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Edit Section"
                    >
                      <MdEdit />
                      <span>Edit</span>
                    </button>
                    
                    <button
                      onClick={() => navigate(`/admin/courses/${courseId}/sections/${section._id}/subsections`)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Manage Subsections"
                    >
                      <FaLayerGroup />
                      <span>Subsections</span>
                    </button>
                    
                    <button
                      onClick={() => navigate(`/admin/courses/${courseId}/sections/${section._id}/problems`)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Manage Problems"
                    >
                      <FaPuzzlePiece />
                      <span>Problems</span>
                    </button>
                    
                    <button
                      onClick={() => handleDeleteSection(section._id, section.title)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Delete Section"
                    >
                      <MdDelete />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Enhanced Create/Edit Section Modal */}
        {(showCreateModal || editingSection) && (
          <div className="fixed inset-0 bg-gray-600/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-8 border-0 w-[600px] shadow-2xl rounded-3xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/20">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                      <HiCollection className="text-2xl text-white" />
                    </div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                      {editingSection ? 'Edit Section' : 'Create New Section'}
                    </h3>
                  </div>
                  <button
                    onClick={cancelEdit}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <MdClose className="text-2xl" />
                  </button>
                </div>
                
                <form onSubmit={editingSection ? handleUpdateSection : handleCreateSection} className="space-y-6">
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                      <HiBookOpen className="text-purple-500" />
                      <span>Section Title</span>
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      value={sectionData.title}
                      onChange={(e) => setSectionData({
                        ...sectionData,
                        title: e.target.value
                      })}
                      placeholder="e.g., Array Fundamentals, Data Structures"
                      required
                    />
                  </div>
                  
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                      <MdEdit className="text-blue-500" />
                      <span>Description</span>
                    </label>
                    <textarea
                      className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      rows={4}
                      value={sectionData.description}
                      onChange={(e) => setSectionData({
                        ...sectionData,
                        description: e.target.value
                      })}
                      placeholder="Brief description of what this section covers..."
                    />
                  </div>
                  
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                      <FaClock className="text-green-500" />
                      <span>Estimated Duration</span>
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="e.g., 2 hours, 1 week, 3 days"
                      value={sectionData.estimatedDuration}
                      onChange={(e) => setSectionData({
                        ...sectionData,
                        estimatedDuration: e.target.value
                      })}
                    />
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
                          <HiCollection />
                          <span>{editingSection ? 'Update Section' : 'Create Section'}</span>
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
      `}</style>
    </div>
  );
};

export default SectionManagement;
