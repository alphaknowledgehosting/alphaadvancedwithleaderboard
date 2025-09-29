import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import subSectionApi from '../../api/subSectionApi';
import sectionApi from '../../api/sectionApi';

const SubSectionPage = () => {
  const { sectionId, subsectionId } = useParams();
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [subsection, setSubsection] = useState(null);
  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (subsectionId && sectionId) {
      fetchSubsectionData();
    }
  }, [subsectionId, sectionId]);

  const fetchSubsectionData = async () => {
    setLoading(true);
    try {
      // For now, we'll fetch subsections by section and find the one we want
      // In a real implementation, you might have a getSubSection endpoint
      const [subSectionsResponse, sectionResponse] = await Promise.all([
        subSectionApi.getSubSectionsBySection(sectionId),
        sectionApi.getSection(sectionId)
      ]);

      if (subSectionsResponse.success) {
        const foundSubsection = subSectionsResponse.data.subSections.find(
          sub => sub._id === subsectionId
        );
        setSubsection(foundSubsection);
      }

      if (sectionResponse.success) {
        setSection(sectionResponse.data.section);
      }
    } catch (error) {
      showError('Failed to fetch subsection details');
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

  if (!subsection) {
    return (
      <div className="max-w-6xl mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Subsection not found</h1>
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
          <a href={`/courses/${section?.courseId?._id}`} className="hover:text-blue-600">
            {section?.courseId?.title}
          </a>
          <span>/</span>
          <a href={`/sections/${sectionId}`} className="hover:text-blue-600">
            {section?.title}
          </a>
          <span>/</span>
          <span className="text-gray-900 dark:text-white">{subsection.title}</span>
        </div>
      </nav>

      {/* Subsection Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {subsection.title}
            </h1>
            {subsection.order !== undefined && (
              <span className="text-sm text-gray-500">
                Subsection {subsection.order + 1}
              </span>
            )}
          </div>
          
          {user && ['Admin', 'Developer'].includes(user.role) && (
            <div className="flex space-x-2">
              <button className="btn-secondary">
                Edit Subsection
              </button>
              <button className="btn-primary">
                Add Problem
              </button>
            </div>
          )}
        </div>
        
        {subsection.description && (
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {subsection.description}
          </p>
        )}
        
        <div className="flex items-center space-x-6 text-sm text-gray-500">
          <span>{subsection.problems?.length || 0} Problems</span>
          {subsection.estimatedDuration && (
            <span>~{subsection.estimatedDuration} duration</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Problems */}
          {subsection.problems && subsection.problems.length > 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Problems
                </h2>
              </div>
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {subsection.problems.map((problem, index) => (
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
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-12 text-center">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                No problems available
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                This subsection doesn't have any problems yet.
              </p>
              {user && ['Admin', 'Developer'].includes(user.role) && (
                <button className="btn-primary">
                  Add Problem
                </button>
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
                href={`/sections/${sectionId}`}
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Back to Section
              </a>
              <a
                href={`/courses/${section?.courseId?._id}`}
                className="block text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Back to Course
              </a>
            </div>
          </div>

          {/* Subsection Info */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Subsection Details
            </h3>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Problems:</span>
                <span className="ml-2 text-gray-900 dark:text-white">
                  {subsection.problems?.length || 0}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Created:</span>
                <span className="ml-2 text-gray-900 dark:text-white">
                  {new Date(subsection.createdAt).toLocaleDateString()}
                </span>
              </div>
              {subsection.estimatedDuration && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                  <span className="ml-2 text-gray-900 dark:text-white">
                    {subsection.estimatedDuration}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Progress (for students) */}
          {user?.role === 'Student' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Your Progress
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Completed:</span>
                  <span className="font-medium">0 / {subsection.problems?.length || 0}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '0%' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubSectionPage;
