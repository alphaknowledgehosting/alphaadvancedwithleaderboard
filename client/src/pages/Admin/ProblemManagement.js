// src/pages/admin/ProblemManagement.jsx
import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { useParams, useNavigate } from 'react-router-dom';
import problemApi from '../../api/problemApi';
import {
  FaPuzzlePiece, FaPlus, FaEdit, FaTrash, FaEye, FaClock,
  FaCode, FaLayerGroup, FaBookOpen, FaArrowLeft, FaChevronRight,
  FaLightbulb, FaTerminal, FaFileCode, FaRocket, FaCog,
  FaBolt, FaTags, FaStar, FaCheck, FaTimes, FaLock, FaUnlock
} from 'react-icons/fa';
import {
  MdAdd, MdEdit, MdDelete, MdVisibility, MdCode,
  MdClose, MdSpeed, MdMemory, MdLightbulb, MdWarning
} from 'react-icons/md';
import {HiCollection} from 'react-icons/hi';
import {
   HiAcademicCap, HiSparkles,
  
} from 'react-icons/hi2';

const defaultLanguages = ['javascript', 'python', 'java', 'cpp', 'c'];

// UPDATED: LeetCode-style default templates with separate starter and driver code
const getDefaultCodeTemplate = (language, functionName = 'solution') => {
  const templates = {
    javascript: {
      starterCode: `function ${functionName}(/* parameters */) {
    // Write your code here
    
}`,
      driverCode: `// Driver code - Students can see but cannot edit
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

{USER_CODE}

// Input processing and function execution
let input = [];
rl.on('line', (line) => {
    input.push(line.trim());
});

rl.on('close', () => {
    // Process input and call ${functionName}
    // Add your input parsing logic here
    const result = ${functionName}(/* parsed parameters */);
    console.log(result);
});`,
      solutionCode: `function ${functionName}(/* parameters */) {
    // Solution implementation
    
}`
    },
    python: {
      starterCode: `def ${functionName}(/* parameters */):
    # Write your code here
    pass`,
      driverCode: `# Driver code - Students can see but cannot edit
import sys

{USER_CODE}

# Input processing and function execution
def main():
    input_data = sys.stdin.read().strip().split('\\n')
    # Process input and call ${functionName}
    # Add your input parsing logic here
    result = ${functionName}(/* parsed parameters */)
    print(result)

if __name__ == "__main__":
    main()`,
      solutionCode: `def ${functionName}(/* parameters */):
    # Solution implementation
    pass`
    },
    java: {
      starterCode: `    public int ${functionName}(/* parameters */) {
        // Write your code here
        return 0;
    }`,
      driverCode: `// Driver code - Students can see but cannot edit
import java.util.*;
import java.io.*;

public class Solution {
{USER_CODE}
    
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Solution sol = new Solution();
        
        // Process input and call ${functionName}
        // Add your input parsing logic here
        int result = sol.${functionName}(/* parsed parameters */);
        System.out.println(result);
        
        sc.close();
    }
}`,
      solutionCode: `    public int ${functionName}(/* parameters */) {
        // Solution implementation
        return 0;
    }`
    },
    cpp: {
      starterCode: `    int ${functionName}(/* parameters */) {
        // Write your code here
        return 0;
    }`,
      driverCode: `// Driver code - Students can see but cannot edit
#include <iostream>
#include <vector>
#include <string>
using namespace std;

class Solution {
public:
{USER_CODE}
};

int main() {
    Solution sol;
    
    // Process input and call ${functionName}
    // Add your input parsing logic here
    int result = sol.${functionName}(/* parsed parameters */);
    cout << result << endl;
    
    return 0;
}`,
      solutionCode: `    int ${functionName}(/* parameters */) {
        // Solution implementation
        return 0;
    }`
    },
    c: {
      starterCode: `int ${functionName}(/* parameters */) {
    // Write your code here
    return 0;
}`,
      driverCode: `// Driver code - Students can see but cannot edit
#include <stdio.h>
#include <stdlib.h>

{USER_CODE}

int main() {
    // Process input and call ${functionName}
    // Add your input parsing logic here
    int result = ${functionName}(/* parsed parameters */);
    printf("%d\\n", result);
    
    return 0;
}`,
      solutionCode: `int ${functionName}(/* parameters */) {
    // Solution implementation
    return 0;
}`
    }
  };
  
  return templates[language] || templates.javascript;
};

const defaultProblemData = (sectionId = '', subsectionId = '') => ({
  title: '',
  statement: '',
  difficulty: 'Easy',
  tags: '',
  sectionId,
  subsectionId,
  hints: [{ content: '', xpCost: 10 }],
  testCases: [{ input: '', expectedOutput: '', isHidden: false }],
  examples: [{ input: '', output: '', explanation: '' }],
  constraints: '',
  xpReward: 50,
  timeLimit: 2,
  memoryLimit: 256,
  allowedLanguages: defaultLanguages,
  codeTemplates: defaultLanguages.map(lang => ({
    language: lang,
    functionName: 'solution',
    ...getDefaultCodeTemplate(lang, 'solution')
  }))
});

const ProblemManagement = () => {
  const { showSuccess, showError, showWarning } = useNotification();
  const { courseId, sectionId, subsectionId } = useParams();
  const navigate = useNavigate();
  const safeTrim = (value) => (typeof value === "string" ? value.trim() : "");
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null);
  const [problemData, setProblemData] = useState(defaultProblemData(sectionId, subsectionId));
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  // For navigation context
  const [section, setSection] = useState(null);
  const [subsection, setSubsection] = useState(null);
  const [course, setCourse] = useState(null);

  useEffect(() => {
    console.log("URL params:", { courseId, sectionId, subsectionId });
  }, [courseId, sectionId, subsectionId]);

  useEffect(() => {
    setProblemData(prev => ({ 
      ...prev, 
      sectionId: sectionId || '', 
      subsectionId: subsectionId || '' 
    }));
  }, [sectionId, subsectionId, showCreateModal, editingProblem]);

  useEffect(() => {
    fetchData();
    fetchNavigationData();
    // eslint-disable-next-line
  }, [sectionId, subsectionId]);

  const fetchNavigationData = async () => {
    try {
      if (courseId) {
        setCourse({ _id: courseId, title: 'Course Title' }); // Placeholder
      }
    } catch (error) {
      console.error('Failed to fetch navigation data:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const queryParams = {};
      if (sectionId) queryParams.sectionId = sectionId;
      if (subsectionId) queryParams.subsectionId = subsectionId;
      
      const { success, data } = await problemApi.getProblems(queryParams);
      if (success) setProblems(data.problems);
    } catch {
      showError('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const buildProblemPayload = (raw, sectionIdParam, subsectionIdParam) => ({
    ...raw,
    sectionId: sectionIdParam,
    subsectionId: subsectionIdParam,
    tags: raw.tags.split(',').map(t => t.trim()).filter(Boolean),
    hints: (raw.hints || []).filter(h => h.content.trim()).map(h => ({
      ...h,
      xpCost: Number(h.xpCost) || 10,
    })),
    testCases: (raw.testCases || []).filter(
      tc => tc.input.trim() && tc.expectedOutput.trim(),
    ),
    examples: (raw.examples || []).filter(
      ex => ex.input.trim() && ex.output.trim(),
    ),
    codeTemplates: raw.codeTemplates || []
  });

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const data = buildProblemPayload(problemData, sectionId, subsectionId);
      if (!data.subsectionId) delete data.subsectionId;
      if (!data.title.trim()) { showError('Title is required'); return; }
      if (!data.statement.trim()) { showError('Problem statement is required'); return; }
      if (!data.sectionId) { showError('Section is required'); return; }
      if (!data.testCases.length) { showError('At least one valid test case is required'); return; }

      // Validate code templates
      if (data.codeTemplates && data.codeTemplates.length > 0) {
        for (const template of data.codeTemplates) {
          if (!template.starterCode || !template.driverCode) {
            showError('Each code template must have both starter code and driver code');
            return;
          }
        }
      }

      console.log('🆕 Creating LeetCode-style problem with templates:', data.codeTemplates.length);

      const response = await problemApi.createProblem(data);
      if (response.success) {
        showSuccess('LeetCode-style problem created successfully!');
        setShowCreateModal(false);
        resetProblemData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to create problem');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateProblem = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const data = buildProblemPayload(problemData, sectionId, subsectionId);
      if (!data.title.trim()) { showError('Title is required'); return; }
      if (!data.statement.trim()) { showError('Problem statement is required'); return; }
      if (!data.sectionId) { showError('Section is required'); return; }
      if (!data.testCases.length) { showError('At least one valid test case is required'); return; }

      // Validate code templates
      if (data.codeTemplates && data.codeTemplates.length > 0) {
        for (const template of data.codeTemplates) {
          if (!template.starterCode || !template.driverCode) {
            showError('Each code template must have both starter code and driver code');
            return;
          }
        }
      }
      
      const response = await problemApi.updateProblem(editingProblem._id, data);
      if (response.success) {
        showSuccess('LeetCode-style problem updated successfully!');
        setEditingProblem(null);
        resetProblemData();
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to update problem');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteProblem = async (problemId, problemTitle) => {
    if (!window.confirm(`Delete problem "${problemTitle}"? This cannot be undone.`)) return;
    try {
      const response = await problemApi.deleteProblem(problemId);
      if (response.success) {
        showWarning(`Problem "${problemTitle}" has been deleted`);
        fetchData();
      }
    } catch (error) {
      showError(error.message || 'Failed to delete problem');
    }
  };

  const startEdit = (problem) => {
    console.log('🔄 Editing LeetCode-style problem:', problem.title);
    
    setEditingProblem(problem);
    
    setProblemData({
      title: safeTrim(problem.title),
      statement: safeTrim(problem.statement),
      difficulty: problem.difficulty || 'Easy',
      tags: Array.isArray(problem.tags) ? problem.tags.join(', ') : safeTrim(problem.tags),
      sectionId: problem.sectionId || sectionId || '',
      subsectionId: problem.subsectionId || subsectionId || '',
      
      // FIX: Safe hints handling
      hints: Array.isArray(problem.hints) && problem.hints.length ? 
        problem.hints.map(h => ({
          content: safeTrim(h?.content),
          xpCost: Number(h?.xpCost) || 10,
        })) : 
        [{ content: '', xpCost: 10 }],
      
      // FIX: Safe testCases handling
      testCases: Array.isArray(problem.testCases) && problem.testCases.length ?
        problem.testCases.map(tc => ({
          input: safeTrim(tc?.input),
          expectedOutput: safeTrim(tc?.expectedOutput),
          isHidden: Boolean(tc?.isHidden)
        })) :
        [{ input: '', expectedOutput: '', isHidden: false }],
      
      // FIX: Safe examples handling
      examples: Array.isArray(problem.examples) && problem.examples.length ?
        problem.examples.map(ex => ({
          input: safeTrim(ex?.input),
          output: safeTrim(ex?.output),
          explanation: safeTrim(ex?.explanation)
        })) :
        [{ input: '', output: '', explanation: '' }],
      
      constraints: safeTrim(problem.constraints),
      xpReward: Number(problem.xpReward) || 50,
      timeLimit: Number(problem.timeLimit) || 2,
      memoryLimit: Number(problem.memoryLimit) || 256,
      allowedLanguages: Array.isArray(problem.allowedLanguages) ? problem.allowedLanguages : defaultLanguages,
      
      // UPDATED: Safe codeTemplates handling for LeetCode-style
      codeTemplates: Array.isArray(problem.codeTemplates) && problem.codeTemplates.length ? 
        problem.codeTemplates.map(template => ({
          language: safeTrim(template?.language) || 'javascript',
          functionName: safeTrim(template?.functionName) || 'solution',
          starterCode: safeTrim(template?.starterCode),
          driverCode: safeTrim(template?.driverCode), 
          solutionCode: safeTrim(template?.solutionCode)
        })) :
        defaultLanguages.map(lang => ({
          language: lang,
          functionName: 'solution',
          ...getDefaultCodeTemplate(lang, 'solution')
        }))
    });
    
    setShowCreateModal(true);
  };

  const resetProblemData = () => setProblemData(defaultProblemData(sectionId, subsectionId));
  const cancelEdit = () => { 
    setEditingProblem(null); 
    setShowCreateModal(false); 
    resetProblemData(); 
  };

  // Navigation helpers
  const handleBack = () => {
    if (subsectionId) {
      navigate(`/admin/courses/${courseId}/sections/${sectionId}/subsections`);
    } else if (sectionId) {
      navigate(`/admin/courses/${courseId}/sections`);
    } else {
      navigate(`/admin/courses`);
    }
  };

  const buildBreadcrumb = () => {
    const items = [];
    
    items.push(
      <button 
        key="courses"
        onClick={() => navigate('/admin/courses')} 
        className="hover:text-blue-600 dark:hover:text-blue-400"
      >
        Courses
      </button>
    );

    if (courseId) {
      items.push(<span key="sep1">/</span>);
      items.push(
        <button 
          key="course"
          onClick={() => navigate(`/admin/courses/${courseId}`)} 
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          {course?.title || 'Course'}
        </button>
      );
    }

    if (sectionId) {
      items.push(<span key="sep2">/</span>);
      items.push(
        <button 
          key="sections"
          onClick={() => navigate(`/admin/courses/${courseId}/sections`)} 
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          Sections
        </button>
      );
    }

    if (subsectionId) {
      items.push(<span key="sep4">/</span>);
      items.push(
        <button 
          key="subsections"
          onClick={() => navigate(`/admin/courses/${courseId}/sections/${sectionId}/subsections`)} 
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          Subsections
        </button>
      );
    }

    items.push(<span key="sep-final">/</span>);
    items.push(
      <span key="problems" className="text-gray-900 dark:text-white">
        Problems
      </span>
    );

    return items;
  };

  // Enhanced add/remove functions for better UX
  const addHint = () => setProblemData(prev => ({ 
    ...prev, 
    hints: [...prev.hints, { content: '', xpCost: 10 }] 
  }));
  
  const removeHint = (index) => setProblemData(prev => ({
    ...prev, 
    hints: prev.hints.filter((_, i) => i !== index),
  }));
  
  const addTestCase = () => setProblemData(prev => ({ 
    ...prev, 
    testCases: [...prev.testCases, { input: '', expectedOutput: '', isHidden: false }] 
  }));
  
  const removeTestCase = (index) => setProblemData(prev => ({
    ...prev, 
    testCases: prev.testCases.filter((_, i) => i !== index),
  }));
  
  const addExample = () => setProblemData(prev => ({
    ...prev, 
    examples: [...prev.examples, { input: '', output: '', explanation: '' }],
  }));
  
  const removeExample = (index) => setProblemData(prev => ({
    ...prev, 
    examples: prev.examples.filter((_, i) => i !== index),
  }));

  // UPDATED: LeetCode-style code template functions
  const addCodeTemplate = () => {
    const newLanguage = 'javascript';
    const template = {
      language: newLanguage,
      functionName: 'solution',
      ...getDefaultCodeTemplate(newLanguage, 'solution')
    };
    setProblemData(prev => ({
      ...prev,
      codeTemplates: [...prev.codeTemplates, template]
    }));
  };

  const removeCodeTemplate = (index) => setProblemData(prev => ({
    ...prev,
    codeTemplates: prev.codeTemplates.filter((_, i) => i !== index)
  }));

  const updateCodeTemplate = (index, field, value) => {
    setProblemData(prev => ({
      ...prev,
      codeTemplates: prev.codeTemplates.map((template, i) => 
        i === index ? { ...template, [field]: value } : template
      )
    }));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200';
      case 'Hard': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-cyan-900/20">
        <div className="max-w-7xl mx-auto p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gradient-to-r from-purple-300 to-blue-300 dark:from-purple-700 dark:to-blue-700 rounded-2xl mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl"></div>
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
      </div>

      <div className="relative max-w-7xl mx-auto p-6 space-y-8">
        {/* Header with Navigation */}
        <div className="mb-8 animate-fade-in-up">
          <nav className="mb-4">
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              {buildBreadcrumb()}
            </div>
          </nav>
          
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              {/* Back Button */}
              <button
                onClick={handleBack}
                className="group flex items-center px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                title="Go back"
              >
                <FaArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200" />
              </button>
              
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg">
                  <FaPuzzlePiece className="text-3xl text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    LeetCode Style Problems
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400 flex items-center space-x-2 mt-2">
                    <HiAcademicCap className="text-green-500" />
                    <span>Create and manage LeetCode-style coding problems</span>
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => { 
                setShowCreateModal(true); 
                setEditingProblem(null); 
                resetProblemData(); 
              }}
              className="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaPlus />
              <span>Create LeetCode Problem</span>
            </button>
          </div>
        </div>

        {/* Problems list */}
        {problems.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-12 text-center">
            <div className="text-8xl mb-6 text-green-400 animate-pulse">🧩</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No LeetCode problems yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Create your first LeetCode-style coding problem.
              <br />
              Problems include starter code, driver code, and test cases.
            </p>
            <button
              onClick={() => { 
                setShowCreateModal(true); 
                setEditingProblem(null); 
                resetProblemData(); 
              }}
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
            >
              <FaPlus className="mr-3" />
              Create LeetCode Problem
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {problems.map((problem, index) => (
              <div key={problem._id} className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/30 p-6 transition-all duration-300 hover:shadow-3xl hover:scale-[1.02]" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                        {problem.title}
                      </h3>
                      <span className={`px-3 py-1 text-xs font-bold rounded-xl shadow-sm ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                      <span className="px-3 py-1 text-xs font-bold rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 shadow-sm border border-purple-200 dark:border-purple-800">
                        <FaStar className="mr-1 inline" />
                        {problem.xpReward} XP
                      </span>
                      <span className="px-3 py-1 text-xs font-bold rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 shadow-sm border border-blue-200 dark:border-blue-800">
                        <FaCode className="mr-1 inline" />
                        LeetCode Style
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 leading-relaxed">
                      {problem.statement?.substring(0, 200)}...
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg">
                          <FaCode className="text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{problem.totalSubmissions || 0}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">submissions</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                          <FaCheck className="text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{problem.successRate?.toFixed ? problem.successRate.toFixed(1) : '—'}%</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">success rate</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 rounded-lg">
                          <FaTerminal className="text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{problem.testCases?.length || 0}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">test cases</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <div className="p-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg">
                          <FaFileCode className="text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">{problem.codeTemplates?.length || 0}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">templates</p>
                        </div>
                      </div>
                    </div>
                    {problem.tags && problem.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {problem.tags.map((tag) => (
                          <span key={tag} className="px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-xl font-medium border border-blue-200 dark:border-blue-800">
                            <FaTags className="mr-1 inline" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-3 ml-6">
                    <button
                      onClick={() => navigate(`/problems/${problem._id}`)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-500 transition-all duration-300 text-sm"
                      title="View Problem"
                    >
                      <MdVisibility />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => startEdit(problem)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Edit Problem"
                    >
                      <MdEdit />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteProblem(problem._id, problem.title)}
                      className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 text-sm shadow-lg"
                      title="Delete Problem"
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

        {/* UPDATED: Enhanced Create/Edit Problem Modal with LeetCode-style Code Templates */}
        {(showCreateModal || editingProblem) && (
          <div className="fixed inset-0 bg-gray-600/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-8 border-0 w-full max-w-7xl max-h-[95vh] overflow-y-auto shadow-2xl rounded-3xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border border-white/20 dark:border-gray-700/20 mb-10">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl shadow-lg">
                      <FaPuzzlePiece className="text-2xl text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {editingProblem ? 'Edit LeetCode Problem' : 'Create New LeetCode Problem'}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Students will see both starter code and driver code, but can only edit starter code
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={cancelEdit}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <MdClose className="text-2xl" />
                  </button>
                </div>

                {/* Enhanced Tab Navigation */}
                <div className="mb-8">
                  <nav className="flex space-x-1 bg-gray-100/50 dark:bg-gray-700/30 rounded-2xl p-1">
                    {[
                      { id: 'basic', label: 'Basic Info', icon: <FaBookOpen /> },
                      { id: 'templates', label: 'LeetCode Templates', icon: <FaFileCode /> },
                      { id: 'examples', label: 'Examples', icon: <FaLightbulb /> },
                      { id: 'tests', label: 'Test Cases', icon: <FaTerminal /> },
                      { id: 'hints', label: 'Hints', icon: <MdLightbulb /> },
                      { id: 'config', label: 'Configuration', icon: <FaCog /> }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                          activeTab === tab.id
                            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg transform scale-105'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
                
                <form onSubmit={editingProblem ? handleUpdateProblem : handleCreateProblem} className="space-y-8">
                  
                  {/* Basic Information Tab */}
                  {activeTab === 'basic' && (
                    <div className="bg-gradient-to-r from-green-50/50 to-emerald-50/50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-6 space-y-6">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                        <FaBookOpen className="text-green-500" />
                        <span>Basic Information</span>
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Problem Title
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                            value={problemData.title}
                            onChange={e => setProblemData({ ...problemData, title: e.target.value })}
                            required
                            placeholder="e.g., Two Sum, Binary Tree Traversal"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Difficulty
                          </label>
                          <select
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                            value={problemData.difficulty}
                            onChange={e => setProblemData({ ...problemData, difficulty: e.target.value })}
                          >
                            <option value="Easy">🟢 Easy</option>
                            <option value="Medium">🟡 Medium</option>
                            <option value="Hard">🔴 Hard</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            XP Reward
                          </label>
                          <input
                            type="number"
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                            value={problemData.xpReward}
                            onChange={e => setProblemData({ ...problemData, xpReward: parseInt(e.target.value) })}
                            min="1"
                            required
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Tags (comma-separated)
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                            placeholder="e.g., arrays, hashing, two-pointers, binary-search"
                            value={problemData.tags}
                            onChange={e => setProblemData({ ...problemData, tags: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Problem Statement
                        </label>
                        <textarea
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                          rows={8}
                          value={problemData.statement}
                          onChange={e => setProblemData({ ...problemData, statement: e.target.value })}
                          required
                          placeholder="Describe the problem in detail with clear requirements and expected behavior..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Constraints (optional)
                        </label>
                        <textarea
                          className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                          rows={4}
                          placeholder="e.g., 1 ≤ nums.length ≤ 10^4, -10^9 ≤ nums[i] ≤ 10^9"
                          value={problemData.constraints}
                          onChange={e => setProblemData({ ...problemData, constraints: e.target.value })}
                        />
                      </div>
                    </div>
                  )}

                  {/* UPDATED: LeetCode Templates Tab */}
                  {activeTab === 'templates' && (
                    <div className="bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10 rounded-2xl p-6 space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                            <FaFileCode className="text-purple-500" />
                            <span>LeetCode-Style Code Templates</span>
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            Students will see both starter code (editable) and driver code (read-only)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={addCodeTemplate}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <FaPlus />
                          <span>Add Template</span>
                        </button>
                      </div>
                      
                      <div className="space-y-6">
                        {problemData.codeTemplates.map((template, index) => (
                          <div key={index} className="bg-white/60 dark:bg-gray-700/60 border border-gray-200/50 dark:border-gray-600/50 rounded-xl p-6 space-y-4">
                            <div className="flex justify-between items-center">
                              <h5 className="text-md font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                                <FaCode className="text-blue-500" />
                                <span>Template {index + 1}</span>
                                <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded font-medium">
                                  LeetCode Style
                                </span>
                              </h5>
                                                              {problemData.codeTemplates.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeCodeTemplate(index)}
                                  className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center space-x-1"
                                >
                                  <FaTrash />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language</label>
                                <select
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                                  value={template.language}
                                  onChange={e => updateCodeTemplate(index, 'language', e.target.value)}
                                >
                                  <option value="javascript">JavaScript</option>
                                  <option value="python">Python</option>
                                  <option value="java">Java</option>
                                  <option value="cpp">C++</option>
                                  <option value="c">C</option>
                                </select>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Function Name</label>
                                <input
                                  type="text"
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                                  value={template.functionName}
                                  onChange={e => updateCodeTemplate(index, 'functionName', e.target.value)}
                                  placeholder="solution"
                                />
                              </div>
                            </div>
                            
                            {/* UPDATED: Starter Code - Students can edit */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                                <FaUnlock className="text-green-500" />
                                <span>Starter Code (Student Editable)</span>
                              </label>
                              <textarea
                                className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                                rows={6}
                                value={template.starterCode}
                                onChange={e => updateCodeTemplate(index, 'starterCode', e.target.value)}
                                placeholder="Function signature with empty implementation that students will fill..."
                              />
                              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                                ✏️ Students can edit this code
                              </p>
                            </div>
                            
                            {/* UPDATED: Driver Code - Students can see but not edit */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                                <FaLock className="text-blue-500" />
                                <span>Driver Code (Visible but Read-Only)</span>
                              </label>
                              <textarea
                                className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                rows={8}
                                value={template.driverCode}
                                onChange={e => updateCodeTemplate(index, 'driverCode', e.target.value)}
                                placeholder="Code that handles input/output and calls student's function. Use {USER_CODE} placeholder..."
                              />
                              <div className="flex items-center justify-between mt-1">
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                  👁️ Students can see but cannot edit this code
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  Use {'{USER_CODE}'} where student's function should be placed
                                </p>
                              </div>
                            </div>
                            
                            {/* Solution Code - Admin only */}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center space-x-2">
                                <MdWarning className="text-amber-500" />
                                <span>Solution Code (Admin Only - Hidden from Students)</span>
                              </label>
                              <textarea
                                className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                                rows={6}
                                value={template.solutionCode}
                                onChange={e => updateCodeTemplate(index, 'solutionCode', e.target.value)}
                                placeholder="Complete working solution for admin reference..."
                              />
                              <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                                🔒 This code is completely hidden from students
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Examples Tab */}
                  {activeTab === 'examples' && (
                    <div className="bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-blue-900/10 dark:to-cyan-900/10 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                          <FaLightbulb className="text-blue-500" />
                          <span>Examples</span>
                        </h4>
                        <button
                          type="button"
                          onClick={addExample}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <FaPlus />
                          <span>Add Example</span>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {problemData.examples.map((example, index) => (
                          <div key={index} className="bg-white/60 dark:bg-gray-700/60 border border-gray-200/50 dark:border-gray-600/50 rounded-xl p-4 space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-blue-700 dark:text-blue-300 text-sm">
                                Example {index + 1}
                              </span>
                              {problemData.examples.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeExample(index)}
                                  className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center space-x-1"
                                >
                                  <FaTrash />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Input
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                  rows={3}
                                  value={example.input}
                                  onChange={e => {
                                    const newExamples = [...problemData.examples];
                                    newExamples[index].input = e.target.value;
                                    setProblemData({ ...problemData, examples: newExamples });
                                  }}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Output
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                  rows={3}
                                  value={example.output}
                                  onChange={e => {
                                    const newExamples = [...problemData.examples];
                                    newExamples[index].output = e.target.value;
                                    setProblemData({ ...problemData, examples: newExamples });
                                  }}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Explanation (optional)
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                                  rows={2}
                                  value={example.explanation}
                                  onChange={e => {
                                    const newExamples = [...problemData.examples];
                                    newExamples[index].explanation = e.target.value;
                                    setProblemData({ ...problemData, examples: newExamples });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Test Cases Tab */}
                  {activeTab === 'tests' && (
                    <div className="bg-gradient-to-r from-orange-50/50 to-red-50/50 dark:from-orange-900/10 dark:to-red-900/10 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                          <FaTerminal className="text-orange-500" />
                          <span>Test Cases</span>
                        </h4>
                        <button
                          type="button"
                          onClick={addTestCase}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <FaPlus />
                          <span>Add Test Case</span>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {problemData.testCases.map((testCase, index) => (
                          <div key={index} className="bg-white/60 dark:bg-gray-700/60 border border-gray-200/50 dark:border-gray-600/50 rounded-xl p-4 space-y-4">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center space-x-3">
                                <span className="font-bold text-orange-700 dark:text-orange-300 text-sm">
                                  Test Case {index + 1}
                                </span>
                                <label className="flex items-center text-xs">
                                  <input
                                    type="checkbox"
                                    className="mr-1"
                                    checked={testCase.isHidden}
                                    onChange={e => {
                                      const newTestCases = [...problemData.testCases];
                                      newTestCases[index].isHidden = e.target.checked;
                                      setProblemData({ ...problemData, testCases: newTestCases });
                                    }}
                                  />
                                  Hidden
                                </label>
                              </div>
                              {problemData.testCases.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeTestCase(index)}
                                  className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center space-x-1"
                                >
                                  <FaTrash />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Input
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                                  rows={3}
                                  value={testCase.input}
                                  onChange={e => {
                                    const newTestCases = [...problemData.testCases];
                                    newTestCases[index].input = e.target.value;
                                    setProblemData({ ...problemData, testCases: newTestCases });
                                  }}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Expected Output
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                                  rows={3}
                                  value={testCase.expectedOutput}
                                  onChange={e => {
                                    const newTestCases = [...problemData.testCases];
                                    newTestCases[index].expectedOutput = e.target.value;
                                    setProblemData({ ...problemData, testCases: newTestCases });
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hints Tab */}
                  {activeTab === 'hints' && (
                    <div className="bg-gradient-to-r from-yellow-50/50 to-orange-50/50 dark:from-yellow-900/10 dark:to-orange-900/10 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                          <MdLightbulb className="text-yellow-500" />
                          <span>Hints</span>
                        </h4>
                        <button
                          type="button"
                          onClick={addHint}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-medium rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
                        >
                          <FaPlus />
                          <span>Add Hint</span>
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {problemData.hints.map((hint, index) => (
                          <div key={index} className="bg-white/60 dark:bg-gray-700/60 border border-gray-200/50 dark:border-gray-600/50 rounded-xl p-4 space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-yellow-700 dark:text-yellow-300 text-sm">
                                Hint {index + 1}
                              </span>
                              {problemData.hints.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeHint(index)}
                                  className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center space-x-1"
                                >
                                  <FaTrash />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                            <div className="space-y-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  Hint Content
                                </label>
                                <textarea
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-300"
                                  rows={3}
                                  value={hint.content}
                                  onChange={e => {
                                    const newHints = [...problemData.hints];
                                    newHints[index].content = e.target.value;
                                    setProblemData({ ...problemData, hints: newHints });
                                  }}
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                  XP Cost
                                </label>
                                <input
                                  type="number"
                                  className="w-full px-3 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-300/50 dark:border-gray-600/50 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-300"
                                  value={hint.xpCost}
                                  onChange={e => {
                                    const newHints = [...problemData.hints];
                                    newHints[index].xpCost = parseInt(e.target.value, 10) || 10;
                                    setProblemData({ ...problemData, hints: newHints });
                                  }}
                                  min="1"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Configuration Tab */}
                  {activeTab === 'config' && (
                    <div className="bg-gradient-to-r from-gray-50/50 to-slate-50/50 dark:from-gray-900/10 dark:to-slate-900/10 rounded-2xl p-6 space-y-6">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                        <FaCog className="text-gray-500" />
                        <span>Configuration</span>
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Time Limit (seconds)
                          </label>
                          <input
                            type="number"
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-300"
                            value={problemData.timeLimit}
                            onChange={e => setProblemData({ ...problemData, timeLimit: parseInt(e.target.value) })}
                            min="1"
                            required
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Memory Limit (MB)
                          </label>
                          <input
                            type="number"
                            className="w-full px-4 py-3 bg-white/60 dark:bg-gray-700/60 border border-gray-300/50 dark:border-gray-600/50 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-all duration-300"
                            value={problemData.memoryLimit}
                            onChange={e => setProblemData({ ...problemData, memoryLimit: parseInt(e.target.value) })}
                            min="1"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Form Actions */}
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
                      className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <FaRocket />
                          <span>{editingProblem ? 'Update LeetCode Problem' : 'Create LeetCode Problem'}</span>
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
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 6s ease-in-out infinite 3s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-bounce-in { animation: bounce-in 0.6s ease-out; }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default ProblemManagement;
