import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import noteApi from '../../api/noteApi';
import problemApi from '../../api/problemApi';

const NotesPage = () => {
  const { problemId } = useParams();
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  
  const [problem, setProblem] = useState(null);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [noteData, setNoteData] = useState({
    title: '',
    content: '',
    tags: [],
    color: 'yellow',
    isPrivate: true
  });

  const [tagInput, setTagInput] = useState('');

  const colors = [
    { name: 'Yellow', value: 'yellow', bg: 'bg-yellow-100', border: 'border-yellow-300' },
    { name: 'Green', value: 'green', bg: 'bg-green-100', border: 'border-green-300' },
    { name: 'Blue', value: 'blue', bg: 'bg-blue-100', border: 'border-blue-300' },
    { name: 'Pink', value: 'pink', bg: 'bg-pink-100', border: 'border-pink-300' },
    { name: 'Purple', value: 'purple', bg: 'bg-purple-100', border: 'border-purple-300' },
    { name: 'Orange', value: 'orange', bg: 'bg-orange-100', border: 'border-orange-300' }
  ];

  useEffect(() => {
    if (problemId) {
      fetchData();
    }
  }, [problemId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [problemResponse, noteResponse] = await Promise.all([
        problemApi.getProblem(problemId),
        noteApi.getNoteByProblem(problemId).catch(() => ({ success: false }))
      ]);

      if (problemResponse.success) {
        setProblem(problemResponse.data.problem);
      }

      if (noteResponse.success) {
        const noteData = noteResponse.data.note;
        setNote(noteData);
        setNoteData({
          title: noteData.title || '',
          content: noteData.content || '',
          tags: noteData.tags || [],
          color: noteData.color || 'yellow',
          isPrivate: noteData.isPrivate !== false
        });
      } else {
        // No existing note, set default values
        setNote(null);
        setNoteData({
          title: problem?.title ? `Notes for ${problem.title}` : '',
          content: '',
          tags: [],
          color: 'yellow',
          isPrivate: true
        });
      }
    } catch (error) {
      showError('Failed to fetch note data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!noteData.content.trim()) {
      showError('Note content cannot be empty');
      return;
    }

    setSaving(true);
    try {
      const response = await noteApi.createOrUpdateNote(problemId, noteData);
      
      if (response.success) {
        setNote(response.data.note);
        showSuccess(note ? 'Note updated successfully!' : 'Note created successfully!');
      }
    } catch (error) {
      showError(error.message || 'Failed to save note');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!note || !window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      const response = await noteApi.deleteNote(note._id);
      
      if (response.success) {
        setNote(null);
        setNoteData({
          title: problem?.title ? `Notes for ${problem.title}` : '',
          content: '',
          tags: [],
          color: 'yellow',
          isPrivate: true
        });
        showSuccess('Note deleted successfully!');
      }
    } catch (error) {
      showError(error.message || 'Failed to delete note');
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !noteData.tags.includes(tag)) {
      setNoteData({
        ...noteData,
        tags: [...noteData.tags, tag]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setNoteData({
      ...noteData,
      tags: noteData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const selectedColor = colors.find(c => c.value === noteData.color) || colors[0];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded mb-6"></div>
          <div className="h-96 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Problem not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <nav className="mb-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <a href="/problems" className="hover:text-blue-600">Problems</a>
            <span>/</span>
            <a href={`/problems/${problemId}`} className="hover:text-blue-600">
              {problem.title}
            </a>
            <span>/</span>
            <span className="text-gray-900 dark:text-white">Notes</span>
          </div>
        </nav>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Problem Notes
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Take personal notes for "{problem.title}"
            </p>
          </div>
          <div className="flex space-x-3">
            <a
              href={`/problems/${problemId}`}
              className="btn-secondary"
            >
              Back to Problem
            </a>
            <a
              href="/notes"
              className="btn-secondary"
            >
              All Notes
            </a>
          </div>
        </div>
      </div>

      {/* Note Editor */}
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 ${selectedColor.border} overflow-hidden`}>
        {/* Note Header */}
        <div className={`${selectedColor.bg} p-4 border-b border-gray-200 dark:border-gray-700`}>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <input
                type="text"
                className="text-lg font-semibold bg-transparent border-none outline-none w-full text-gray-900 placeholder-gray-600"
                placeholder="Note title..."
                value={noteData.title}
                onChange={(e) => setNoteData({ ...noteData, title: e.target.value })}
              />
            </div>
            <div className="flex items-center space-x-3">
              {/* Color Picker */}
              <div className="flex space-x-1">
                {colors.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setNoteData({ ...noteData, color: color.value })}
                    className={`w-6 h-6 rounded-full ${color.bg} border-2 ${
                      noteData.color === color.value ? 'border-gray-600' : 'border-gray-300'
                    }`}
                    title={color.name}
                  />
                ))}
              </div>
              
              {/* Privacy Toggle */}
              <label className="flex items-center text-sm">
                <input
                  type="checkbox"
                  checked={noteData.isPrivate}
                  onChange={(e) => setNoteData({ ...noteData, isPrivate: e.target.checked })}
                  className="mr-2"
                />
                Private
              </label>
            </div>
          </div>
        </div>

        {/* Note Content */}
        <div className="p-6">
          <textarea
            className="w-full h-96 resize-none border-none outline-none bg-transparent text-gray-900 dark:text-white placeholder-gray-500 text-base leading-relaxed"
            placeholder="Start writing your notes here...

You can include:
• Key insights and approach
• Important observations
• Mistakes to avoid
• Alternative solutions
• Time/space complexity notes
• Links to helpful resources"
            value={noteData.content}
            onChange={(e) => setNoteData({ ...noteData, content: e.target.value })}
          />
        </div>

        {/* Tags Section */}
        <div className="px-6 pb-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {noteData.tags.map((tag) => (
              <span
                key={tag}
                className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1 rounded-full text-sm flex items-center"
              >
                {tag}
                <button
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-2 text-gray-600 hover:text-gray-800 dark:hover:text-gray-400"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Add tags..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              onClick={handleAddTag}
              className="btn-secondary"
              disabled={!tagInput.trim()}
            >
              Add Tag
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {note ? (
              <>Last updated: {new Date(note.updatedAt).toLocaleDateString()}</>
            ) : (
              <>New note</>
            )}
          </div>
          <div className="flex space-x-3">
            {note && (
              <button
                onClick={handleDelete}
                className="text-red-600 hover:text-red-800 px-4 py-2 text-sm font-medium"
              >
                Delete Note
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saving || !noteData.content.trim()}
              className="btn-primary"
            >
              {saving ? (
                <div className="loading-spinner"></div>
              ) : (
                note ? 'Update Note' : 'Save Note'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Note Tips */}
      <div className="mt-6 bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
          💡 Note-taking Tips
        </h3>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• Document your thought process and approach</li>
          <li>• Note down edge cases and test scenarios</li>
          <li>• Include time and space complexity analysis</li>
          <li>• Save useful code snippets and patterns</li>
          <li>• Tag notes for easy searching and organization</li>
        </ul>
      </div>
    </div>
  );
};

export default NotesPage;
