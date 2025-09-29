// src/pages/admin/CourseManagement.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';
import courseApi from '../../api/courseApi';
import sectionApi from '../../api/sectionApi';
import subSectionApi from '../../api/subSectionApi';
import problemApi from '../../api/problemApi';

import {
  FaBook, FaPlus, FaEdit, FaTrash, FaEye, FaUsers, FaClock,
  FaGraduationCap, FaChevronDown, FaCode, FaPuzzlePiece,
  FaStar, FaCheck, FaTimes, FaExclamationTriangle, FaHome,
  FaArrowLeft, FaSearch, FaFilter, FaTags, FaBolt, FaLayerGroup,
  FaImage, FaUpload, FaCamera
} from 'react-icons/fa';
import {
  MdPublic, MdLock, MdAdd, MdEdit, MdDelete, MdVisibility,
  MdAccessTime, MdCategory, MdLightbulb, MdSpeed, MdMemory,
  MdCloudUpload, MdImage, MdClose
} from 'react-icons/md';
import {
  HiSparkles, HiLightningBolt, HiPuzzle, HiAcademicCap,
  HiChartBar, HiClock, HiBookOpen, HiCollection
} from 'react-icons/hi';

// Enhanced Image Upload Component
const ImageUploadComponent = ({ onImageSelect, selectedImage, label = "Upload Image" }) => {
  const fileInputRef = useRef();
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(selectedImage || null);

  const handleFiles = (files) => {
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      // Call parent handler
      onImageSelect(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setPreview(null);
    onImageSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
        <FaCamera className="text-purple-500" />
        <span>{label}</span>
      </label>
      
      <div
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-300 cursor-pointer ${
          dragActive
            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleChange}
        />
        
        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Course cover preview"
              className="max-h-48 mx-auto rounded-xl object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeImage();
              }}
              className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
            >
              <MdClose />
            </button>
            <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Click to change image or drag & drop a new one
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="p-4 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-2xl">
                <MdCloudUpload className="text-4xl text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div>
              <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                Drop your course cover image here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                or click to browse files
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                PNG, JPG up to 10MB
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Main Course Management Component with Enhanced Create Modal
const CourseManagement = () => {
  const navigate = useNavigate();
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const [createCourseData, setCreateCourseData] = useState({
    title: '',
    description: '',
    category: '',
    difficulty: 'Beginner',
    isPublic: true,
    estimatedDuration: ''
  });
  const [coverImage, setCoverImage] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await courseApi.getCourses({ isPublic: '' });
      if (response.success) {
        setCourses(response.data.courses);
      }
    } catch (error) {
      showError('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const uploadCoverImage = async (courseId, imageFile) => {
    try {
      const formData = new FormData();
      formData.append('coverImage', imageFile);
      
      // Update your courseApi to include this method
      const response = await fetch(`/api/courses/${courseId}/cover-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload cover image');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Cover image upload error:', error);
      throw error;
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCreateLoading(true);

    try {
      // Step 1: Create the course
      const response = await courseApi.createCourse(createCourseData);
      
      if (response.success) {
        const courseId = response.data.course._id;
        
        // Step 2: Upload cover image if provided
        if (coverImage) {
          try {
            await uploadCoverImage(courseId, coverImage);
            showSuccess('Course created successfully with cover image!');
          } catch (imageError) {
            console.error('Cover image upload failed:', imageError);
            showWarning('Course created successfully, but cover image upload failed');
          }
        } else {
          showSuccess('Course created successfully!');
        }
        
        // Reset form and close modal
        setShowCreateModal(false);
        setCreateCourseData({
          title: '',
          description: '',
          category: '',
          difficulty: 'Beginner',
          isPublic: true,
          estimatedDuration: ''
        });
        setCoverImage(null);
        
        // Refresh courses list
        fetchCourses();
      }
    } catch (error) {
      showError(error.message || 'Failed to create course');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (!window.confirm(`Are you sure you want to delete course "${courseTitle}"? This will also delete all sections, subsections, problems, and submissions. This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await courseApi.deleteCourse(courseId);
      if (response.success) {
        showWarning(`Course "${courseTitle}" has been deleted`);
        fetchCourses();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete course');
    }
  };

  const handleManageCourse = (course) => {
    navigate(`/admin/courses/${course._id}/sections`);
  };

  const getDifficultyConfig = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': 
        return {
          color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800',
          icon: <HiSparkles className="mr-1" />
        };
      case 'Intermediate': 
        return {
          color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800',
          icon: <HiLightningBolt className="mr-1" />
        };
      case 'Advanced': 
        return {
          color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800',
          icon: <FaBolt className="mr-1" />
        };
      default: 
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700/30 dark:text-gray-300 border border-gray-200 dark:border-gray-600',
          icon: <HiPuzzle className="mr-1" />
        };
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
                <FaGraduationCap className="text-3xl text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent animate-text-shimmer">
                  Course Management
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                  <HiAcademicCap className="text-purple-500" />
                  <span>Create and manage courses, sections, and learning paths</span>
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
                <span>Create Course</span>
              </button>
            </div>
          </div>
        </div>

        {/* Courses Grid - same as before */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-slide-in-up">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="bg-gradient-to-r from-purple-300 to-blue-300 dark:from-purple-700 dark:to-blue-700 rounded-2xl h-48 mb-6"></div>
                <div className="space-y-3">
                  <div className="h-6 bg-gradient-to-r from-purple-200 to-blue-200 dark:from-purple-800 dark:to-blue-800 rounded-lg"></div>
                  <div className="h-4 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-lg"></div>
                  <div className="h-4 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 rounded-lg w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center animate-bounce-in">
            <div className="relative inline-block mb-8">
              <FaGraduationCap className="text-8xl text-gray-300 dark:text-gray-600 animate-pulse" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 blur-2xl animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No courses yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Create your first course to get started with building amazing learning experiences.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaPlus className="mr-3" />
              Create Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-slide-in-up">
            {courses.map((course, index) => {
              const difficultyConfig = getDifficultyConfig(course.difficulty);
              
              return (
                <div 
                  key={course._id} 
                  className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-3xl hover:scale-[1.02] animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative mb-6">
                    <img
                      src={course.coverImage?.url || '/api/placeholder/400/200'}
                      alt={course.title}
                      className="w-full h-48 object-cover rounded-2xl"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk3YTNiNCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkNvdXJzZSBJbWFnZTwvdGV4dD48L3N2Zz4=';
                      }}
                    />
                    
                    {/* Badges */}
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg ${difficultyConfig.color}`}>
                        {difficultyConfig.icon}
                        {course.difficulty}
                      </span>
                    </div>
                    <div className="absolute top-3 left-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                        course.isPublic 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800' 
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800'
                      }`}>
                        {course.isPublic ? <MdPublic className="mr-1 inline" /> : <MdLock className="mr-1 inline" />}
                        {course.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                    
                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 py-4">
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg">
                          <HiCollection className="text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{course.sections?.length || 0}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">sections</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                          <FaUsers className="text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{course.students?.length || 0}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">students</p>
                        </div>
                      </div>
                    </div>

                    {course.estimatedDuration && (
                      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <FaClock className="text-purple-500" />
                        <span>{course.estimatedDuration}</span>
                      </div>
                    )}
                    
                    {course.category && (
                      <div className="flex items-center space-x-2">
                        <span className="px-3 py-1 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-800 dark:text-purple-300 rounded-xl text-xs font-bold border border-purple-200 dark:border-purple-800">
                          <MdCategory className="mr-1 inline" />
                          {course.category}
                        </span>
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2 pt-4">
                      <a
                        href={`/courses/${course._id}`}
                        className="flex items-center justify-center px-3 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-500 transition-all duration-300 text-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Preview Course"
                      >
                        <MdVisibility className="mr-1" />
                        Preview
                      </a>
                      <button
                        onClick={() => handleManageCourse(course)}
                        className="flex items-center justify-center px-3 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                        title="Manage Course Content"
                      >
                        <MdEdit className="mr-1" />
                        Manage
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course._id, course.title)}
                        className="flex items-center justify-center px-3 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                        title="Delete Course"
                      >
                        <FaTrash className="mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Enhanced Create Course Modal with Cover Image Upload */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-8 border-0 w-[700px] max-h-[95vh] overflow-y-auto shadow-2xl rounded-3xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/20">
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl shadow-lg">
                    <FaGraduationCap className="text-2xl text-white" />
                  </div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Create New Course
                  </h3>
                </div>
                
                <form onSubmit={handleCreateCourse} className="space-y-6">
                  {/* Cover Image Upload */}
                  <ImageUploadComponent
                    onImageSelect={setCoverImage}
                    selectedImage={null}
                    label="Course Cover Image"
                  />

                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                      <FaBook className="text-purple-500" />
                      <span>Course Title</span>
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      value={createCourseData.title}
                      onChange={(e) => setCreateCourseData({
                        ...createCourseData,
                        title: e.target.value
                      })}
                      required
                      placeholder="Enter course title"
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
                      value={createCourseData.description}
                      onChange={(e) => setCreateCourseData({
                        ...createCourseData,
                        description: e.target.value
                      })}
                      required
                      placeholder="Describe what students will learn"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                        <MdCategory className="text-green-500" />
                        <span>Category</span>
                      </label>
                      <select
                        className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                        value={createCourseData.category}
                        onChange={(e) => setCreateCourseData({
                          ...createCourseData,
                          category: e.target.value
                        })}
                      >
                        <option value="">Select Category</option>
                        <option value="Programming">💻 Programming</option>
                        <option value="Data Structures">🏗️ Data Structures</option>
                        <option value="Algorithms">⚡ Algorithms</option>
                        <option value="System Design">🏛️ System Design</option>
                        <option value="Database">🗃️ Database</option>
                        <option value="Web Development">🌐 Web Development</option>
                        <option value="Mobile Development">📱 Mobile Development</option>
                        <option value="Machine Learning">🤖 Machine Learning</option>
                      </select>
                    </div>
                    
                    <div className="group">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                        <FaBolt className="text-orange-500" />
                        <span>Difficulty</span>
                      </label>
                      <select
                        className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 appearance-none"
                        value={createCourseData.difficulty}
                        onChange={(e) => setCreateCourseData({
                          ...createCourseData,
                          difficulty: e.target.value
                        })}
                      >
                        <option value="Beginner">🟢 Beginner</option>
                        <option value="Intermediate">🟡 Intermediate</option>
                        <option value="Advanced">🔴 Advanced</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="group">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                      <FaClock className="text-purple-500" />
                      <span>Estimated Duration</span>
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                      placeholder="e.g., 4 weeks, 10 hours"
                      value={createCourseData.estimatedDuration}
                      onChange={(e) => setCreateCourseData({
                        ...createCourseData,
                        estimatedDuration: e.target.value
                      })}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="isPublic"
                      checked={createCourseData.isPublic}
                      onChange={(e) => setCreateCourseData({
                        ...createCourseData,
                        isPublic: e.target.checked
                      })}
                      className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                    <label htmlFor="isPublic" className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                      <MdPublic className="text-green-500" />
                      <span>Make course publicly visible</span>
                    </label>
                  </div>

                  <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateModal(false);
                        setCoverImage(null);
                      }}
                      className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createLoading}
                      className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50"
                    >
                      {createLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <FaGraduationCap />
                          <span>Create Course</span>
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

export default CourseManagement;
