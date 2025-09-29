import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import submissionApi from '../../api/submissionApi';

// Submission Detail Modal Component
const SubmissionDetailModal = ({ submission, onClose }) => {
  const [submissionDetails, setSubmissionDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showError, showSuccess } = useNotification();

  useEffect(() => {
    fetchSubmissionDetails();
  }, [submission._id]);

  const fetchSubmissionDetails = async () => {
    setLoading(true);
    try {
      console.log('Fetching details for submission:', submission._id);
      const response = await submissionApi.getSubmission(submission._id);
      console.log('Submission details response:', response);
      
      if (response.success) {
        const details = response.data.submission;
        console.log('Raw submission details:', details);
        console.log('Test case results:', details.testCaseResults);
        console.log('Test cases passed:', details.testCasesPassed);
        console.log('Total test cases:', details.totalTestCases);
        
        // Calculate test case stats on frontend as fallback
        const testCaseResults = details.testCaseResults || [];
        const calculatedPassed = testCaseResults.filter(tc => 
          tc.passed === true || tc.status === 'Passed'
        ).length;
        const calculatedTotal = testCaseResults.length;
        
        const processedDetails = {
          ...details,
          testCasesPassed: details.testCasesPassed || calculatedPassed,
          totalTestCases: details.totalTestCases || calculatedTotal,
          testCaseResults: testCaseResults.map((tc, index) => ({
            ...tc,
            passed: tc.passed !== undefined ? tc.passed : tc.status === 'Passed'
          }))
        };
        
        console.log('Processed submission details:', processedDetails);
        setSubmissionDetails(processedDetails);
      }
    } catch (error) {
      console.error('Error fetching submission details:', error);
      showError('Failed to fetch submission details');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'Accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'Wrong Answer': return 'bg-red-100 text-red-800 border-red-200';
      case 'Time Limit Exceeded': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Memory Limit Exceeded': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Runtime Error': return 'bg-red-100 text-red-800 border-red-200';
      case 'Compilation Error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showSuccess('Code copied to clipboard!');
    } catch (err) {
      showError('Failed to copy code');
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white dark:bg-gray-800 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Submission Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-300 rounded"></div>
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
          </div>
        ) : submissionDetails ? (
          <div className="space-y-6">
            {/* Debug Info - Remove in production */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded text-xs">
              <strong>Debug:</strong> Passed: {submissionDetails.testCasesPassed}, Total: {submissionDetails.totalTestCases}, Results Length: {submissionDetails.testCaseResults?.length || 0}
            </div>

            {/* Problem Info */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Problem</h4>
                  <a
                    href={`/problems/${submissionDetails.problemId?._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium"
                  >
                    {submissionDetails.problemId?.title}
                  </a>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Difficulty: {submissionDetails.problemId?.difficulty}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Submission Info</h4>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <div>Submitted: {new Date(submissionDetails.createdAt).toLocaleString()}</div>
                    <div>Language: {submissionDetails.language?.toUpperCase()}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verdict and Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`px-4 py-2 rounded-lg border ${getVerdictColor(submissionDetails.verdict)}`}>
                  <div className="font-semibold">{submissionDetails.verdict}</div>
                </div>
              </div>
              {/* <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {submissionDetails.executionTime ? `${submissionDetails.executionTime}ms` : 'N/A'}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Execution Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {submissionDetails.memoryUsed ? `${(submissionDetails.memoryUsed / 1024).toFixed(2)}MB` : 'N/A'}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Memory Used</div>
              </div> */}
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {submissionDetails.testCasesPassed || 0}/{submissionDetails.totalTestCases || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Test Cases Passed</div>
              </div>
            </div>

            {/* Raw Test Case Data Debug - Remove in production */}
            {submissionDetails.testCaseResults && submissionDetails.testCaseResults.length > 0 && (
              <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded text-xs">
                <strong>Raw Test Results:</strong>
                <pre className="mt-1 overflow-x-auto">
                  {JSON.stringify(submissionDetails.testCaseResults, null, 2)}
                </pre>
              </div>
            )}

            {/* Error Message (if any) */}
            {submissionDetails.error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="font-semibold text-red-800 dark:text-red-300 mb-2">Error Details</h4>
                <pre className="text-sm text-red-700 dark:text-red-400 whitespace-pre-wrap font-mono">
                  {submissionDetails.error}
                </pre>
              </div>
            )}

            {/* Test Cases (if available) */}
            {submissionDetails.testCaseResults && submissionDetails.testCaseResults.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Test Case Results ({submissionDetails.testCaseResults.length} total)
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {submissionDetails.testCaseResults.map((testCase, index) => {
                    const isPassed = testCase.passed === true || testCase.status === 'Passed';
                    return (
                      <div
                        key={index}
                        className={`p-3 rounded border ${
                          isPassed
                            ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                            : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">Test Case {index + 1}</span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            isPassed
                              ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                          }`}>
                            {isPassed ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                        
                        {/* Show details for failed test cases */}
                        {!isPassed && (
                          <div className="text-sm space-y-2">
                            {testCase.input && (
                              <div>
                                <strong>Input:</strong>
                                <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 text-xs font-mono overflow-x-auto">
                                  {testCase.input}
                                </pre>
                              </div>
                            )}
                            {testCase.expectedOutput && (
                              <div>
                                <strong>Expected:</strong>
                                <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 text-xs font-mono overflow-x-auto">
                                  {testCase.expectedOutput}
                                </pre>
                              </div>
                            )}
                            {testCase.actualOutput && (
                              <div>
                                <strong>Your Output:</strong>
                                <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 text-xs font-mono overflow-x-auto">
                                  {testCase.actualOutput}
                                </pre>
                              </div>
                            )}
                            {testCase.output && !testCase.actualOutput && (
                              <div>
                                <strong>Output:</strong>
                                <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1 text-xs font-mono overflow-x-auto">
                                  {testCase.output}
                                </pre>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Show execution stats if available */}
                        {(testCase.executionTime || testCase.memoryUsed) && (
                          <div className="flex space-x-4 text-xs text-gray-500 mt-2">
                            {testCase.executionTime && (
                              <span>Time: {testCase.executionTime}ms</span>
                            )}
                            {testCase.memoryUsed && (
                              <span>Memory: {(testCase.memoryUsed / 1024).toFixed(2)}MB</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Show message if no test case results */}
            {(!submissionDetails.testCaseResults || submissionDetails.testCaseResults.length === 0) && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg text-center">
                <p className="text-gray-600 dark:text-gray-400">
                  No detailed test case results available for this submission.
                </p>
              </div>
            )}

            {/* Source Code */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold text-gray-900 dark:text-white">Source Code</h4>
                <button
                  onClick={() => copyToClipboard(submissionDetails.code)}
                  className="btn-secondary text-sm flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy</span>
                </button>
              </div>
              <div className="bg-gray-900 p-4 rounded-lg overflow-auto max-h-96">
                <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                  {submissionDetails.code}
                </pre>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              {/* <a
                href={`/problems/${submissionDetails.problemId?._id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                View Problem
              </a> */}
              <button
                onClick={onClose}
                className="btn-primary"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-red-600 mb-2">Failed to load submission details</div>
            <button onClick={onClose} className="btn-secondary">
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const SubmissionHistoryPage = () => {
  const { user } = useAuth();
  const { showError } = useNotification();
  
  const [submissions, setSubmissions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    verdict: '',
    language: '',
    problemId: ''
  });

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

      const [submissionsResponse, statsResponse] = await Promise.all([
        submissionApi.getUserSubmissions(params),
        submissionApi.getSubmissionStats()
      ]);

      if (submissionsResponse.success) {
        setSubmissions(submissionsResponse.data.submissions);
        setPagination(submissionsResponse.data.pagination);
      }

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      showError('Failed to fetch submission data');
    } finally {
      setLoading(false);
    }
  };

  // Modal handlers
  const handleViewDetails = (submission) => {
    console.log('Opening modal for submission:', submission);
    setSelectedSubmission(submission);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSubmission(null);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'Accepted': return 'bg-green-100 text-green-800';
      case 'Wrong Answer': return 'bg-red-100 text-red-800';
      case 'Time Limit Exceeded': return 'bg-yellow-100 text-yellow-800';
      case 'Memory Limit Exceeded': return 'bg-orange-100 text-orange-800';
      case 'Runtime Error': return 'bg-red-100 text-red-800';
      case 'Compilation Error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'Hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading && !stats) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="grid grid-cols-4 gap-6 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Submission History
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Track your coding progress and submission results
        </p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.totalSubmissions}</div>
            <div className="text-gray-600 dark:text-gray-400">Total Submissions</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-green-600">{stats.acceptedSubmissions}</div>
            <div className="text-gray-600 dark:text-gray-400">Accepted</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-purple-600">{stats.accuracy}%</div>
            <div className="text-gray-600 dark:text-gray-400">Accuracy</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-orange-600">
              {stats.languageStats?.length || 0}
            </div>
            <div className="text-gray-600 dark:text-gray-400">Languages Used</div>
          </div>
        </div>
      )}

      {/* Verdict Distribution */}
      {stats && stats.verdictStats && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Submission Distribution
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.verdictStats.map((stat) => (
              <div key={stat._id} className="text-center">
                <div className={`text-2xl font-bold mb-1 ${getVerdictColor(stat._id).split(' ')[1]}`}>
                  {stat.count}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {stat._id}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Language Distribution */}
      {stats && stats.languageStats && stats.languageStats.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Language Usage
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {stats.languageStats.map((stat) => (
              <div key={stat._id} className="text-center">
                <div className="text-xl font-bold text-blue-600 mb-1">
                  {stat.count}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                  {stat._id}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Verdict
            </label>
            <select
              className="input-field"
              value={filters.verdict}
              onChange={(e) => handleFilterChange('verdict', e.target.value)}
            >
              <option value="">All Verdicts</option>
              <option value="Accepted">Accepted</option>
              <option value="Wrong Answer">Wrong Answer</option>
              <option value="Time Limit Exceeded">Time Limit Exceeded</option>
              <option value="Memory Limit Exceeded">Memory Limit Exceeded</option>
              <option value="Runtime Error">Runtime Error</option>
              <option value="Compilation Error">Compilation Error</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Language
            </label>
            <select
              className="input-field"
              value={filters.language}
              onChange={(e) => handleFilterChange('language', e.target.value)}
            >
              <option value="">All Languages</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Per Page
            </label>
            <select
              className="input-field"
              value={pagination.limit}
              onChange={(e) => setPagination(prev => ({ 
                ...prev, 
                limit: parseInt(e.target.value),
                page: 1 
              }))}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setFilters({ verdict: '', language: '', problemId: '' });
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      {loading ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-4 bg-gray-300 rounded w-24"></div>
                <div className="h-4 bg-gray-300 rounded flex-1"></div>
                <div className="h-4 bg-gray-300 rounded w-20"></div>
                <div className="h-4 bg-gray-300 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
            No submissions found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start solving problems to see your submission history here.
          </p>
          <a href="/problems" className="btn-primary">
            Browse Problems
          </a>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Problem
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Verdict
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Language
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Memory
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {submissions.map((submission) => (
                    <tr key={submission._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4">
                        <div>
                          <a
                            href={`/problems/${submission.problemId?._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
                          >
                            {submission.problemId?.title}
                          </a>
                          <div className={`text-sm ${getDifficultyColor(submission.problemId?.difficulty)}`}>
                            {submission.problemId?.difficulty}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getVerdictColor(submission.verdict)}`}>
                          {submission.verdict}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white capitalize">
                        {submission.language}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {submission.executionTime ? `${submission.executionTime}ms` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {submission.memoryUsed ? `${(submission.memoryUsed / 1024).toFixed(2)}MB` : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(submission.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => handleViewDetails(submission)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 font-medium hover:underline focus:outline-none focus:underline"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page <= 1}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page >= pagination.pages}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      Showing{' '}
                      <span className="font-medium">
                        {((pagination.page - 1) * pagination.limit) + 1}
                      </span>{' '}
                      to{' '}
                      <span className="font-medium">
                        {Math.min(pagination.page * pagination.limit, pagination.total)}
                      </span>{' '}
                      of{' '}
                      <span className="font-medium">{pagination.total}</span>{' '}
                      results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                      {Array.from({ length: Math.min(pagination.pages, 10) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <button
                            key={page}
                            onClick={() => setPagination(prev => ({ ...prev, page }))}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === pagination.page
                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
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

      {/* Submission Detail Modal */}
      {showModal && selectedSubmission && (
        <SubmissionDetailModal
          submission={selectedSubmission}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default SubmissionHistoryPage;
