import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import courseApi from '../../api/courseApi';
import sectionApi from '../../api/sectionApi';
import problemApi from '../../api/problemApi';
import {
  FaBook,
  FaList,
  FaCode,
  FaChevronDown,
  FaChevronRight,
  FaPlay,
  FaCheck,
  FaTimes,
  FaClock,
  FaStar,
  FaExpand,
  FaCompress,
  FaEdit,
  FaCog,
  FaLayerGroup,
  FaBookOpen,
  FaGraduationCap,
  FaTrophy,
  FaRocket,
  FaLightbulb,
  FaChartBar,
  FaArrowRight
} from 'react-icons/fa';
import {
  HiSparkles,
  HiLightningBolt,
  HiAcademicCap,
  HiBookOpen,
  HiCollection,
  HiChevronDown,
  HiChevronRight,
  HiPlay,
  HiCheckCircle,
  HiXCircle,
  HiClock,
  HiBadgeCheck,
  HiExclamationCircle,
  HiRefresh,
  HiEye,
  HiTrendingUp,
  HiCube,
  HiDocumentText
} from 'react-icons/hi';
import {
  MdExpandMore,
  MdExpandLess,
  MdSchool,
  MdMenuBook,
  MdLibraryBooks,
  MdAssignment,
  MdEdit,
  MdSettings,
  MdViewModule,
  MdPlaylistPlay,
  MdAnalytics
} from 'react-icons/md';

const CourseDetailPage = () => {
  const { courseId } = useParams();
  const id = courseId;
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [expandedSubsections, setExpandedSubsections] = useState({});
  const [userSubmissions, setUserSubmissions] = useState({});

  useEffect(() => {
    if (id) {
      fetchCourseData();
    }
  }, [id]);

  useEffect(() => {
    if (sections.length > 0 && user) {
      fetchUserSubmissions();
    }
  }, [sections, user]);

  const fetchCourseData = async () => {
    setLoading(true);
    try {
      console.log('Fetching course data for course ID:', id);
      
      const [courseResponse, sectionsResponse] = await Promise.all([
        courseApi.getCourse(id),
        sectionApi.getSectionsByCourse(id)
      ]);

      if (courseResponse.success) {
        setCourse(courseResponse.data.course);
        console.log('Course loaded:', courseResponse.data.course.title);
      }

      if (sectionsResponse.success) {
        const sectionsData = sectionsResponse.data.sections;
        console.log('Sections loaded:', sectionsData.length);
        
        const enhancedSections = await Promise.all(
          sectionsData.map(async (section) => {
            console.log(`Processing section: ${section.title} (ID: ${section._id})`);
            
            try {
              const enhancedSubsections = await Promise.all(
                (section.subsections || []).map(async (subsection) => {
                  console.log(`Processing subsection: ${subsection.title} (ID: ${subsection._id})`);
                  
                  try {
                    const subsectionProblemsResponse = await problemApi.getProblems({
                      subsectionId: subsection._id,
                      courseId: id,
                      sectionId: section._id
                    });
                    
                    const subsectionProblems = subsectionProblemsResponse.success ? subsectionProblemsResponse.data.problems : [];
                    console.log(`Subsection ${subsection.title} has ${subsectionProblems.length} problems`);

                    return {
                      ...subsection,
                      problems: subsectionProblems
                    };
                  } catch (error) {
                    console.error(`Error loading problems for subsection ${subsection.title}:`, error);
                    return {
                      ...subsection,
                      problems: []
                    };
                  }
                })
              );

              return {
                ...section,
                problems: [],
                subsections: enhancedSubsections
              };
            } catch (error) {
              console.error(`Error processing section ${section.title}:`, error);
              return {
                ...section,
                problems: [],
                subsections: section.subsections || []
              };
            }
          })
        );

        setSections(enhancedSections);
        
        const initialExpanded = {};
        enhancedSections.forEach(section => {
          initialExpanded[section._id] = true;
        });
        setExpandedSections(initialExpanded);

        console.log('Enhanced sections with problems loaded:', enhancedSections);
      }

      if (user && ['Admin', 'Developer', 'Mentee'].includes(user.role)) {
        try {
          const statsResponse = await courseApi.getCourseStats(id);
          if (statsResponse.success) {
            setStats(statsResponse.data.stats);
          }
        } catch (error) {
          console.log('Stats not available for this user');
        }
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
      showError('Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSubmissions = async () => {
    if (!user) return;
    
    try {
      console.log('Fetching user submissions...');
      
      const allProblemIds = [];
      
      sections.forEach(section => {
        console.log(`Collecting problems from section: ${section.title}`);
        
        if (section.subsections && Array.isArray(section.subsections)) {
          section.subsections.forEach(subsection => {
            console.log(`Collecting problems from subsection: ${subsection.title}`);
            
            if (subsection.problems && Array.isArray(subsection.problems)) {
              subsection.problems.forEach(problem => {
                if (problem && problem._id) {
                  allProblemIds.push(problem._id);
                  console.log(`Added subsection problem: ${problem.title} (${problem._id})`);
                }
              });
            }
          });
        }
      });

      console.log(`Total problems found: ${allProblemIds.length}`, allProblemIds);

      if (allProblemIds.length > 0) {
        const response = await problemApi.getUserSubmissionsByProblems(allProblemIds);
        if (response.success) {
          setUserSubmissions(response.data.submissions);
          console.log('User submissions loaded:', Object.keys(response.data.submissions).length);
        }
      } else {
        console.log('No problems found to fetch submissions for');
      }
    } catch (error) {
      console.error('Failed to fetch user submissions:', error);
    }
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const toggleSubsection = (subsectionId) => {
    setExpandedSubsections(prev => ({
      ...prev,
      [subsectionId]: !prev[subsectionId]
    }));
  };

  const getDifficultyBadgeColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Intermediate': return 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 dark:from-yellow-900/30 dark:to-orange-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
      case 'Advanced': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 dark:from-red-900/30 dark:to-pink-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      default: return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 dark:from-gray-900/30 dark:to-slate-900/30 dark:text-gray-300 border border-gray-200 dark:border-gray-800';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 border border-green-200 dark:border-green-800';
      case 'Medium': return 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 dark:from-yellow-900/30 dark:to-orange-900/30 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800';
      case 'Hard': return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 dark:from-red-900/30 dark:to-pink-900/30 dark:text-red-300 border border-red-200 dark:border-red-800';
      default: return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 dark:from-gray-900/30 dark:to-slate-900/30 dark:text-gray-300 border border-gray-200 dark:border-gray-800';
    }
  };

  const getSuccessRateColor = (rate) => {
    if (rate >= 70) return 'text-green-600 dark:text-green-400';
    if (rate >= 40) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getSubmissionStatus = (problemId) => {
    if (!problemId) {
      return {
        status: 'Not Attempted',
        color: 'bg-gray-400 dark:bg-gray-600',
        icon: <HiClock />,
        textColor: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-100 dark:bg-gray-700'
      };
    }

    const submission = userSubmissions[problemId.toString()];

    const hasSolved = user?.solvedProblems?.some(solvedId => 
      solvedId.toString() === problemId.toString()
    );

    if (hasSolved) {
      return {
        status: 'Solved',
        color: 'bg-green-500 dark:bg-green-600',
        icon: <HiCheckCircle />,
        textColor: 'text-green-600 dark:text-green-400',
        bgColor: 'bg-green-100 dark:bg-green-900/30'
      };
    }

    if (!submission) {
      return {
        status: 'Not Attempted',
        color: 'bg-gray-400 dark:bg-gray-600',
        icon: <HiClock />,
        textColor: 'text-gray-600 dark:text-gray-400',
        bgColor: 'bg-gray-100 dark:bg-gray-700'
      };
    }

    switch (submission.verdict) {
      case 'Accepted':
        return {
          status: 'Solved',
          color: 'bg-green-500 dark:bg-green-600',
          icon: <HiCheckCircle />,
          textColor: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-100 dark:bg-green-900/30'
        };
      case 'Wrong Answer':
      case 'Runtime Error':
      case 'Time Limit Exceeded':
      case 'Memory Limit Exceeded':
      case 'Compilation Error':
        return {
          status: 'Attempted',
          color: 'bg-red-500 dark:bg-red-600',
          icon: <HiXCircle />,
          textColor: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-100 dark:bg-red-900/30'
        };
      case 'Pending':
        return {
          status: 'Running',
          color: 'bg-blue-500 dark:bg-blue-600',
          icon: <HiRefresh />,
          textColor: 'text-blue-600 dark:text-blue-400',
          bgColor: 'bg-blue-100 dark:bg-blue-900/30'
        };
      default:
        return {
          status: 'Attempted',
          color: 'bg-yellow-500 dark:bg-yellow-600',
          icon: <HiExclamationCircle />,
          textColor: 'text-yellow-600 dark:text-yellow-400',
          bgColor: 'bg-yellow-100 dark:bg-yellow-900/30'
        };
    }
  };

  const getSectionSolvedCount = (section) => {
    let solvedCount = 0;
    let totalCount = 0;

    if (section.subsections && Array.isArray(section.subsections)) {
      section.subsections.forEach(subsection => {
        if (subsection.problems && Array.isArray(subsection.problems)) {
          subsection.problems.forEach(problem => {
            if (problem && problem._id) {
              totalCount++;
              const status = getSubmissionStatus(problem._id);
              if (status.status === 'Solved') {
                solvedCount++;
              }
            }
          });
        }
      });
    }

    return { solved: solvedCount, total: totalCount };
  };

  const ProblemRow = ({ problem, index, isSubsection = false }) => {
    if (!problem || !problem._id) {
      console.warn('Invalid problem data:', problem);
      return null;
    }

    const statusInfo = getSubmissionStatus(problem._id);
    
    return (
      <tr 
        className="group hover:bg-violet-50 dark:hover:bg-violet-900/10 cursor-pointer transition-all duration-200 border-b border-gray-100 dark:border-gray-700"
        onClick={() => window.location.href = `/problems/${problem._id}`}
      >
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-violet-600 dark:text-violet-400">
          {index + 1}
        </td>
        <td className="px-6 py-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className={`p-1 rounded-full ${statusInfo.bgColor}`}>
                <div className="text-lg">
                  {statusInfo.icon}
                </div>
              </div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {problem.title || 'Untitled Problem'}
              </div>
            </div>
            {problem.tags && Array.isArray(problem.tags) && problem.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 ml-8">
                {problem.tags.slice(0, 3).map((tag, tagIndex) => (
                  <span
                    key={tagIndex}
                    className="inline-flex items-center px-2 py-1 text-xs bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 text-violet-800 dark:text-violet-300 rounded-full border border-violet-200 dark:border-violet-700"
                  >
                    #{tag}
                  </span>
                ))}
                {problem.tags.length > 3 && (
                  <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
                    +{problem.tags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${getDifficultyColor(problem.difficulty)}`}>
            {problem.difficulty || 'Easy'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center space-x-2">
            <div className={`flex items-center space-x-1 text-sm font-bold ${getSuccessRateColor(problem.successRate || 0)}`}>
              <HiTrendingUp />
              <span>{problem.successRate?.toFixed(1) || '0.0'}%</span>
            </div>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {problem.totalSubmissions || 0} submissions
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 text-yellow-800 dark:text-yellow-300 text-sm font-semibold rounded-xl border border-yellow-200 dark:border-yellow-800">
            <FaStar className="mr-1" />
            {problem.xpReward || 0} XP
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-xl text-sm font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border`}>
            <span className="text-lg">
              {statusInfo.icon}
            </span>
            <span>{statusInfo.status}</span>
          </div>
        </td>
      </tr>
    );
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20">
        <div className="max-w-7xl mx-auto p-6">
          <div className="animate-pulse space-y-8">
            <div className="h-16 bg-gradient-to-r from-violet-200 to-purple-200 dark:from-violet-800 dark:to-purple-800 rounded-3xl"></div>
            <div className="h-80 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900 dark:to-purple-900 rounded-3xl"></div>
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gradient-to-r from-violet-100 to-purple-100 dark:from-violet-900/50 dark:to-purple-900/50 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20 flex items-center justify-center">
        <div className="text-center bg-white dark:bg-gray-800 rounded-3xl p-12 shadow-2xl border border-violet-200 dark:border-violet-800">
          <div className="relative inline-block mb-6">
            <HiBookOpen className="text-8xl text-violet-300 dark:text-violet-600" />
            <HiSparkles className="absolute -top-2 -right-2 text-3xl text-violet-500 animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-violet-900 dark:text-violet-100 mb-4">Course not found</h1>
          <p className="text-violet-700 dark:text-violet-300 max-w-md mx-auto">
            The course you're looking for doesn't exist or has been removed from our platform.
          </p>
        </div>
      </div>
    );
  }

  const totalProblems = sections.reduce((total, section) => {
    const subsectionProblems = (section.subsections && Array.isArray(section.subsections)) 
      ? section.subsections.reduce((subTotal, subsection) => 
          subTotal + ((subsection.problems && Array.isArray(subsection.problems)) ? subsection.problems.length : 0), 0) 
      : 0;
    return total + subsectionProblems;
  }, 0);

  const totalSolved = sections.reduce((total, section) => {
    const sectionCount = getSectionSolvedCount(section);
    return total + sectionCount.solved;
  }, 0);

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-violet-900/20 dark:via-purple-900/20 dark:to-indigo-900/20">
      {/* Enhanced Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white py-16">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl animate-float-delayed"></div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center mb-8">
            <div className="flex space-x-4">
              <button
                onClick={() => {
                  const allExpanded = {};
                  sections.forEach(section => { allExpanded[section._id] = true; });
                  setExpandedSections(allExpanded);
                }}
                className="group inline-flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <FaExpand className="group-hover:animate-pulse" />
                <span className="font-medium">Expand All</span>
              </button>
              <button
                onClick={() => setExpandedSections({})}
                className="group inline-flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <FaCompress className="group-hover:animate-pulse" />
                <span className="font-medium">Collapse All</span>
              </button>
            </div>
            
            {/* Enhanced Stats Pills */}
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30">
                <MdViewModule className="text-xl" />
                <span className="font-bold">{sections.length}</span>
                <span className="font-medium">Sections</span>
              </div>
              <div className="flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30">
                <HiDocumentText className="text-xl" />
                <span className="font-bold">{totalSolved}/{totalProblems}</span>
                <span className="font-medium">Problems</span>
              </div>
              {user && (
                <div className="flex items-center space-x-2 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30">
                  <FaTrophy className="text-xl text-yellow-300" />
                  <span className="font-bold">{totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0}%</span>
                  <span className="font-medium">Complete</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl border border-white/30">
                <MdSchool className="text-4xl" />
              </div>
              <div>
                <h1 className="text-5xl md:text-6xl font-bold mb-2">{course.title}</h1>
                <p className="text-xl text-white/90 max-w-3xl">
                  {course.description || 'Master programming concepts through structured learning paths and hands-on problem solving'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {sections.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-violet-200 dark:border-violet-800">
            <div className="relative inline-block mb-8">
              <HiCollection className="text-8xl text-violet-300 dark:text-violet-600" />
              <HiSparkles className="absolute -top-2 -right-2 text-3xl text-violet-500 animate-pulse" />
            </div>
            <h3 className="text-3xl font-bold text-violet-900 dark:text-violet-100 mb-4">
              Course Content Coming Soon
            </h3>
            <p className="text-violet-700 dark:text-violet-300 text-lg max-w-md mx-auto">
              Our expert instructors are preparing comprehensive learning materials. Check back soon for updates!
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {sections.map((section, sectionIndex) => {
              const subsections = (section.subsections && Array.isArray(section.subsections)) ? section.subsections : [];
              const totalSectionProblems = subsections.reduce((sum, sub) => 
                sum + ((sub.problems && Array.isArray(sub.problems)) ? sub.problems.length : 0), 0
              );
              
              const sectionProgress = getSectionSolvedCount(section);

              return (
                <div key={section._id} className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-violet-100 dark:border-violet-800 overflow-hidden hover:shadow-2xl transition-all duration-300">
                  {/* Enhanced Section Header */}
                  <div 
                    className="p-8 cursor-pointer hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all duration-200 border-l-4 border-violet-500"
                    onClick={() => toggleSection(section._id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="flex-shrink-0 p-4 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl shadow-lg">
                          {expandedSections[section._id] ? (
                            <HiChevronDown className="w-8 h-8 text-white transition-transform duration-300" />
                          ) : (
                            <HiChevronRight className="w-8 h-8 text-white transition-transform duration-300" />
                          )}
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                            Section {sectionIndex + 1}: {section.title}
                          </h3>
                          {section.description && (
                            <p className="text-gray-600 dark:text-gray-400 text-lg">
                              {section.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl border border-purple-200 dark:border-purple-800">
                          <MdLibraryBooks className="text-purple-600 dark:text-purple-400" />
                          <span className="text-sm font-bold text-purple-600 dark:text-purple-400">{subsections.length} Subsections</span>
                        </div>
                        <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-2xl border border-green-200 dark:border-green-800">
                          <HiCheckCircle className="text-green-600 dark:text-green-400" />
                          <span className="text-sm font-bold text-green-600 dark:text-green-400">
                            {sectionProgress.solved}/{totalSectionProblems} Problems
                          </span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-3 shadow-inner">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-emerald-600 h-3 rounded-full transition-all duration-500 shadow-sm"
                              style={{ 
                                width: `${totalSectionProblems > 0 ? (sectionProgress.solved / totalSectionProblems) * 100 : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-violet-600 dark:text-violet-400 min-w-[3rem]">
                            {totalSectionProblems > 0 ? Math.round((sectionProgress.solved / totalSectionProblems) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Section Content */}
                  {expandedSections[section._id] && (
                    <div className="border-t border-violet-100 dark:border-violet-800">
                      {subsections.length > 0 ? (
                        subsections.map((subsection, subsectionIndex) => {
                          const subsectionProblems = (subsection.problems && Array.isArray(subsection.problems)) ? subsection.problems : [];
                          
                          return (
                            <div key={subsection._id} className="border-t border-gray-100 dark:border-gray-700">
                              {/* Enhanced Subsection Header */}
                              <div 
                                className="p-6 ml-6 cursor-pointer hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 dark:hover:from-green-900/10 dark:hover:to-emerald-900/10 transition-all duration-200 border-l-4 border-green-500"
                                onClick={() => toggleSubsection(subsection._id)}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-4">
                                    <div className="flex-shrink-0 p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-md">
                                      {expandedSubsections[subsection._id] ? (
                                        <HiChevronDown className="w-6 h-6 text-white transition-transform duration-300" />
                                      ) : (
                                        <HiChevronRight className="w-6 h-6 text-white transition-transform duration-300" />
                                      )}
                                    </div>
                                    <div>
                                      <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200">
                                        {sectionIndex + 1}.{subsectionIndex + 1} {subsection.title}
                                      </h4>
                                      {subsection.description && (
                                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                                          {subsection.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-2xl border border-green-200 dark:border-green-800">
                                    <HiDocumentText className="text-green-600 dark:text-green-400" />
                                    <span className="text-sm font-bold text-green-600 dark:text-green-400">
                                      {subsectionProblems.length} Problems
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Enhanced Subsection Problems */}
                              {expandedSubsections[subsection._id] && subsectionProblems.length > 0 && (
                                <div className="ml-12 p-8 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-800/50 dark:to-gray-800 border-l-2 border-green-200 dark:border-green-800">
                                  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-green-100 dark:border-green-800">
                                    <div className="overflow-x-auto">
                                      <table className="min-w-full">
                                        <thead className="bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
                                          <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">#</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">Problem</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">Difficulty</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">Success Rate</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">XP Reward</th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-wider">Status</th>
                                          </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800">
                                          {subsectionProblems.map((problem, problemIndex) => (
                                            <ProblemRow 
                                              key={problem._id} 
                                              problem={problem} 
                                              index={problemIndex} 
                                              isSubsection={true}
                                            />
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {expandedSubsections[subsection._id] && subsectionProblems.length === 0 && (
                                <div className="ml-12 p-8 text-center">
                                  <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 rounded-2xl p-12 border border-violet-200 dark:border-violet-800">
                                    <HiDocumentText className="w-16 h-16 mx-auto mb-4 text-violet-300 dark:text-violet-600" />
                                    <h4 className="text-lg font-bold text-violet-900 dark:text-violet-100 mb-2">No problems yet</h4>
                                    <p className="text-violet-700 dark:text-violet-300">This subsection is being prepared with exciting problems!</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-12 text-center bg-gradient-to-r from-gray-50 to-violet-50 dark:from-gray-800/50 dark:to-violet-900/10">
                          <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 shadow-xl border border-violet-200 dark:border-violet-800">
                            <MdLibraryBooks className="w-20 h-20 mx-auto mb-6 text-violet-300 dark:text-violet-600" />
                            <h4 className="text-2xl font-bold text-violet-900 dark:text-violet-100 mb-4">No subsections available</h4>
                            <p className="text-violet-700 dark:text-violet-300 max-w-md mx-auto">
                              This section is being organized into learning subsections with structured problem sets.
                            </p>
                            {user && ['Admin', 'Developer'].includes(user.role) && (
                              <div className="mt-8">
                                <a 
                                  href={`/admin/courses/${courseId}/sections/${section._id}/subsections`} 
                                  className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                  <FaPlus />
                                  <span>Add Subsections</span>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Enhanced Floating Action Buttons */}
      {user && ['Admin', 'Developer'].includes(user.role) && (
        <div className="fixed bottom-8 right-8 flex flex-col space-y-4">
          <a
            href={`/admin/courses/${course?._id}/sections`}
            className="group flex items-center justify-center w-16 h-16 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1"
            title="Edit Course"
          >
            <MdEdit className="w-7 h-7 group-hover:scale-110 transition-transform" />
          </a>
          <a
            href={`/admin/courses/${course?._id}/sections`}
            className="group flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1"
            title="Manage Sections"
          >
            <MdSettings className="w-7 h-7 group-hover:scale-110 transition-transform" />
          </a>
        </div>
      )}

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
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
      `}</style>
    </div>
  );
};

export default CourseDetailPage;
