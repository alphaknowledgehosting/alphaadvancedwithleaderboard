import React, { useState, useEffect } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import editorialApi from '../../api/editorialApi';
import problemApi from '../../api/problemApi';

const EditorialManagement = () => {
  const { showSuccess, showError, showWarning } = useNotification();
  
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState('');
  const [editorials, setEditorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEditorial, setEditingEditorial] = useState(null);
  
  const [editorialData, setEditorialData] = useState({
    title: '',
    content: '',
    approach: 'Other',
    timeComplexity: '',
    spaceComplexity: '',
    youtubeLinks: [{ title: '', url: '' }],
    codeSnippets: [{ language: 'javascript', code: '' }]
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    if (selectedProblem) {
      fetchEditorials();
    } else {
      setEditorials([]);
    }
  }, [selectedProblem]);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const response = await problemApi.getProblems({ limit: 100 });
      if (response.success) {
        setProblems(response.data.problems);
        if (response.data.problems.length > 0) {
          setSelectedProblem(response.data.problems[0]._id);
        }
      }
    } catch (error) {
      showError('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const fetchEditorials = async () => {
    if (!selectedProblem) return;
    
    try {
      const response = await editorialApi.getEditorialsByProblem(selectedProblem);
      if (response.success) {
        setEditorials(response.data.editorials);
      }
    } catch (error) {
      showError('Failed to fetch editorials');
    }
  };

  const handleCreateEditorial = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const data = {
        ...editorialData,
        youtubeLinks: editorialData.youtubeLinks.filter(link => link.title.trim() && link.url.trim()),
        codeSnippets: editorialData.codeSnippets.filter(snippet => snippet.code.trim())
      };

      const response = await editorialApi.createEditorial(selectedProblem, data);
      
      if (response.success) {
        showSuccess('Editorial created successfully!');
        setShowCreateModal(false);
        resetEditorialData();
        fetchEditorials(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to create editorial');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateEditorial = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const data = {
        ...editorialData,
        youtubeLinks: editorialData.youtubeLinks.filter(link => link.title.trim() && link.url.trim()),
        codeSnippets: editorialData.codeSnippets.filter(snippet => snippet.code.trim())
      };

      const response = await editorialApi.updateEditorial(editingEditorial._id, data);
      
      if (response.success) {
        showSuccess('Editorial updated successfully!');
        setEditingEditorial(null);
        resetEditorialData();
        fetchEditorials(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to update editorial');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEditorial = async (editorialId, editorialTitle) => {
    if (!window.confirm(`Are you sure you want to delete editorial "${editorialTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await editorialApi.deleteEditorial(editorialId);
      if (response.success) {
        showWarning(`Editorial "${editorialTitle}" has been deleted`);
        fetchEditorials(); // Refresh the list
      }
    } catch (error) {
      showError(error.message || 'Failed to delete editorial');
    }
  };

  const startEdit = (editorial) => {
    setEditingEditorial(editorial);
    setEditorialData({
      title: editorial.title,
      content: editorial.content,
      approach: editorial.approach || 'Other',
      timeComplexity: editorial.timeComplexity || '',
      spaceComplexity: editorial.spaceComplexity || '',
      youtubeLinks: editorial.youtubeLinks?.length > 0 ? editorial.youtubeLinks : [{ title: '', url: '' }],
      codeSnippets: editorial.codeSnippets?.length > 0 ? editorial.codeSnippets : [{ language: 'javascript', code: '' }]
    });
  };

  const resetEditorialData = () => {
    setEditorialData({
      title: '',
      content: '',
      approach: 'Other',
      timeComplexity: '',
      spaceComplexity: '',
      youtubeLinks: [{ title: '', url: '' }],
      codeSnippets: [{ language: 'javascript', code: '' }]
    });
  };

  const cancelEdit = () => {
    setEditingEditorial(null);
    setShowCreateModal(false);
    resetEditorialData();
  };

  const addYouTubeLink = () => {
    setEditorialData(prev => ({
      ...prev,
      youtubeLinks: [...prev.youtubeLinks, { title: '', url: '' }]
    }));
  };

  const removeYouTubeLink = (index) => {
    setEditorialData(prev => ({
      ...prev,
      youtubeLinks: prev.youtubeLinks.filter((_, i) => i !== index)
    }));
  };

  const addCodeSnippet = () => {
    setEditorialData(prev => ({
      ...prev,
      codeSnippets: [...prev.codeSnippets, { language: 'javascript', code: '' }]
    }));
  };

  const removeCodeSnippet = (index) => {
    setEditorialData(prev => ({
      ...prev,
      codeSnippets: prev.codeSnippets.filter((_, i) => i !== index)
    }));
  };

  const selectedProblemData = problems.find(p => p._id === selectedProblem);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="h-12 bg-gray-300 rounded mb-4"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-300 rounded"></div>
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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Editorial Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Create and manage problem editorials with solutions
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            disabled={!selectedProblem}
            className="btn-primary disabled:opacity-50"
          >
            Create Editorial
          </button>
        </div>
      </div>

      {/* Problem Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="flex items-center space-x-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select Problem:
          </label>
          <select
            className="input-field flex-1 max-w-md"
            value={selectedProblem}
            onChange={(e) => setSelectedProblem(e.target.value)}
          >
            <option value="">Choose a problem...</option>
            {problems.map((problem) => (
              <option key={problem._id} value={problem._id}>
                {problem.title} ({problem.difficulty})
              </option>
            ))}
          </select>
          {selectedProblemData && (
            <a
              href={`/problems/${selectedProblem}`}
              className="btn-secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              View Problem
            </a>
          )}
        </div>
      </div>

      {/* Editorials List */}
      {!selectedProblem ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
            Select a problem
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Choose a problem from the dropdown above to manage its editorials.
          </p>
        </div>
      ) : editorials.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💡</div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
            No editorials yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create the first editorial for "{selectedProblemData?.title}".
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create Editorial
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {editorials.map((editorial) => (
            <div key={editorial._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {editorial.title}
                    </h3>
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                      {editorial.approach}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-3">
                    {editorial.content?.substring(0, 300)}...
                  </p>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-500 mb-3">
                    {editorial.timeComplexity && (
                      <span>Time: {editorial.timeComplexity}</span>
                    )}
                    {editorial.spaceComplexity && (
                      <span>Space: {editorial.spaceComplexity}</span>
                    )}
                    <span>{editorial.likes?.length || 0} likes</span>
                    <span>By {editorial.author?.name}</span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    {editorial.codeSnippets?.length > 0 && (
                      <span className="text-green-600">
                        {editorial.codeSnippets.length} code snippets
                      </span>
                    )}
                    {editorial.youtubeLinks?.length > 0 && (
                      <span className="text-red-600">
                        {editorial.youtubeLinks.length} video explanations
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <a
                    href={`/editorials/${editorial._id}`}
                    className="btn-secondary"
                  >
                    View
                  </a>
                  <button
                    onClick={() => startEdit(editorial)}
                    className="btn-secondary"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEditorial(editorial._id, editorial.title)}
                    className="text-red-600 hover:text-red-800 p-2"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Editorial Modal */}
      {(showCreateModal || editingEditorial) && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white dark:bg-gray-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
                {editingEditorial ? 'Edit Editorial' : 'Create New Editorial'}
              </h3>
              
              <form onSubmit={editingEditorial ? handleUpdateEditorial : handleCreateEditorial} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Editorial Title
                    </label>
                    <input
                      type="text"
                      className="input-field mt-1"
                      value={editorialData.title}
                      onChange={(e) => setEditorialData({ ...editorialData, title: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Approach
                    </label>
                    <select
                      className="input-field mt-1"
                      value={editorialData.approach}
                      onChange={(e) => setEditorialData({ ...editorialData, approach: e.target.value })}
                    >
                      <option value="Brute Force">Brute Force</option>
                      <option value="Optimized">Optimized</option>
                      <option value="Mathematical">Mathematical</option>
                      <option value="Dynamic Programming">Dynamic Programming</option>
                      <option value="Greedy">Greedy</option>
                      <option value="Divide and Conquer">Divide and Conquer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Time Complexity (optional)
                    </label>
                    <input
                      type="text"
                      className="input-field mt-1"
                      placeholder="e.g., O(n log n)"
                      value={editorialData.timeComplexity}
                      onChange={(e) => setEditorialData({ ...editorialData, timeComplexity: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Space Complexity (optional)
                    </label>
                    <input
                      type="text"
                      className="input-field mt-1"
                      placeholder="e.g., O(1)"
                      value={editorialData.spaceComplexity}
                      onChange={(e) => setEditorialData({ ...editorialData, spaceComplexity: e.target.value })}
                    />
                  </div>
                </div>

                {/* Editorial Content */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Editorial Content (Markdown supported)
                  </label>
                  <textarea
                    className="input-field mt-1"
                    rows={12}
                    value={editorialData.content}
                    onChange={(e) => setEditorialData({ ...editorialData, content: e.target.value })}
                    placeholder="Write your editorial explanation here. You can use Markdown formatting."
                    required
                  />
                </div>

                {/* YouTube Links */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      YouTube Video Links (optional)
                    </label>
                    <button type="button" onClick={addYouTubeLink} className="btn-secondary">
                      Add Video
                    </button>
                  </div>
                  <div className="space-y-3">
                    {editorialData.youtubeLinks.map((link, index) => (
                      <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium">Video {index + 1}</span>
                          {editorialData.youtubeLinks.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeYouTubeLink(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Title
                            </label>
                            <input
                              type="text"
                              className="input-field"
                              placeholder="Video title"
                              value={link.title}
                              onChange={(e) => {
                                const newLinks = [...editorialData.youtubeLinks];
                                newLinks[index].title = e.target.value;
                                setEditorialData({ ...editorialData, youtubeLinks: newLinks });
                              }}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              YouTube URL
                            </label>
                            <input
                              type="url"
                              className="input-field"
                              placeholder="https://www.youtube.com/watch?v=..."
                              value={link.url}
                              onChange={(e) => {
                                const newLinks = [...editorialData.youtubeLinks];
                                newLinks[index].url = e.target.value;
                                setEditorialData({ ...editorialData, youtubeLinks: newLinks });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Code Snippets */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Code Snippets
                    </label>
                    <button type="button" onClick={addCodeSnippet} className="btn-secondary">
                      Add Code Snippet
                    </button>
                  </div>
                  <div className="space-y-4">
                    {editorialData.codeSnippets.map((snippet, index) => (
                      <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center space-x-3">
                            <span className="font-medium">Code Snippet {index + 1}</span>
                            <select
                              className="input-field w-auto"
                              value={snippet.language}
                              onChange={(e) => {
                                const newSnippets = [...editorialData.codeSnippets];
                                newSnippets[index].language = e.target.value;
                                setEditorialData({ ...editorialData, codeSnippets: newSnippets });
                              }}
                            >
                              <option value="javascript">JavaScript</option>
                              <option value="python">Python</option>
                              <option value="java">Java</option>
                              <option value="cpp">C++</option>
                              <option value="c">C</option>
                            </select>
                          </div>
                          {editorialData.codeSnippets.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCodeSnippet(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          className="code-editor w-full h-40 resize-none"
                          placeholder="Enter your code here..."
                          value={snippet.code}
                          onChange={(e) => {
                            const newSnippets = [...editorialData.codeSnippets];
                            newSnippets[index].code = e.target.value;
                            setEditorialData({ ...editorialData, codeSnippets: newSnippets });
                          }}
                          spellCheck={false}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="btn-primary"
                  >
                    {actionLoading ? (
                      <div className="loading-spinner"></div>
                    ) : (
                      editingEditorial ? 'Update Editorial' : 'Create Editorial'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorialManagement;
