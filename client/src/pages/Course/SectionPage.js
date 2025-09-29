import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import sectionApi from '../../api/sectionApi';
import subSectionApi from '../../api/subSectionApi';

const SectionPage = () => {
  const { courseId, sectionId } = useParams();
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [section, setSection] = useState(null);
  const [subSections, setSubSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sectionId) {
      fetchSectionData();
    }
  }, [sectionId]);

  const fetchSectionData = async () => {
    setLoading(true);
    try {
      const [sectionResponse, subSectionsResponse] = await Promise.all([
        sectionApi.getSection(sectionId),
        subSectionApi.getSubSectionsBySection(sectionId)
      ]);

      if (sectionResponse.success) {
        setSection(sectionResponse.data.section);
      }

      if (subSectionsResponse.success) {
        setSubSections(subSectionsResponse.data.subSections);
      }
    } catch (error) {
      showError('Failed to fetch section details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-4"></div>
          <div className="h-4 bg-gray-300 rounded mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!section) {
    return (
      <div className="max-w-6xl mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Section not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <a href="/courses" className="hover:text-blue-600">Courses</a>
          <span>/</span>
          <a href={`/courses/${section.courseId?._id}`} className="hover:text-blue-600">
            {section.courseId?.title}
          </a>
          <span>/</span>
          <span className="text-gray-900 dark:text-white">{section.title}</span>
        </div>
      </nav>

      {/* Section Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {section.title}
            </h1>
            {section.order !== undefined && (
              <span className="text-sm text-gray-500">
                Section {section.order + 1}
              </span>
            )}
          </div>
          
          {user && ['Admin', 'Developer'].includes(user.role) && (
            <div className="flex space-x-2">
              <button className="btn-secondary">
                Edit Section
              </button>
              <button className="btn-primary">
                Add Problem
              </button>
            </div>
          )}
        </div>
        
        {section.description && (
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {section.description}
          </p>
        )}
        
        <div className="flex items-center space-x-6 text-sm text-gray-500">
          <span>{section.problems?.length || 0} Problems</span>
          <span>{subSections.length} Subsections</span>
          {section.estimatedDuration && (
            <span>~{section.estimatedDuration} duration</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Problems */}
          {section.problems && section.problems.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Problems
                </h2>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {section.problems.map((problem, index) => (
                  <div
                    key={problem._id}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => window.location.href = `/problems/${problem._id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className="text-gray-400 font-mono text-sm">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {problem.title}
                          </h3>
                          {problem.description && (
                            <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                              {problem.description.substring(0, 100)}...
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className={`difficulty-${problem.difficulty?.toLowerCase() || 'easy'}`}>
                          {problem.difficulty}
                        </span>
                        <div className="xp-badge">
                          {problem.xpReward || 0} XP
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subsections */}
          {subSections.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Subsections
                </h2>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {subSections.map((subsection) => (
                  <div
                    key={subsection._id}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={() => window.location.href = `/sections/${sectionId}/subsections/${subsection._id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          {subsection.title}
                        </h3>
                        {subsection.description && (
                          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                            {subsection.description}
                          </p>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-500">
                        {subsection.problems?.length || 0} problems
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {(!section.problems || section.problems.length === 0) && subSections.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                No content available
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                This section doesn't have any problems or subsections yet.
              </p>
              {user && ['Admin', 'Developer'].includes(user.role) && (
                <div className="space-x-3">
                  <button className="btn-primary">
                    Add Problem
                  </button>
                  <button className="btn-secondary">
                    Add Subsection
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Navigation */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Navigation
            </h3>
            <div className="space-y-2">
              <a
                href={`/courses/${section.courseId?._id}`}
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Back to Course
              </a>
              {user?.role === 'Student' && (
                <>
                  <a href="#" className="block text-gray-600 dark:text-gray-400 text-sm">
                    Previous Section
                  </a>
                  <a href="#" className="block text-gray-600 dark:text-gray-400 text-sm">
                    Next Section
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Section Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Section Details
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Problems:</span>
                <span className="ml-2 text-gray-900 dark:text-white">
                  {section.problems?.length || 0}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Subsections:</span>
                <span className="ml-2 text-gray-900 dark:text-white">
                  {subSections.length}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Created:</span>
                <span className="ml-2 text-gray-900 dark:text-white">
                  {new Date(section.createdAt).toLocaleDateString()}
                </span>
              </div>
              {section.estimatedDuration && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {section.estimatedDuration}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SectionPage;
