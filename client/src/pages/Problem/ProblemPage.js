// src/pages/ProblemPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import problemApi from '../../api/problemApi';
import editorialApi from '../../api/editorialApi';
import submissionApi from '../../api/submissionApi';
import noteApi from '../../api/noteApi';
import Editor from '@monaco-editor/react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import {
  FaPlay, FaPaperPlane, FaCog, FaKeyboard, FaCode, FaEdit, FaTimes,
  FaExpand, FaCompress, FaStickyNote, FaSave, FaArrowLeft, FaClock,
  FaLock, FaUnlock, FaLightbulb, FaHeart, FaRegHeart, FaEye, FaTrash,
  FaPlus, FaGraduationCap, FaTrophy, FaStar, FaTag, FaBookOpen, FaShare,
  FaFire, FaCopy, FaChevronDown, FaChevronUp
} from 'react-icons/fa';
import {
  HiSparkles, HiLightningBolt, HiCheckCircle, HiXCircle, HiClock,
  HiExclamationCircle, HiRefresh, HiCube, HiCollection, HiAcademicCap,
  HiBookOpen, HiColorSwatch, HiDocumentText, HiPencil, HiChevronDown,
  HiChevronRight, HiBadgeCheck
} from 'react-icons/hi';
import {
  MdSettings, MdFullscreen, MdFullscreenExit, MdNotes, MdClose,
  MdSave, MdDelete, MdPlayArrow, MdSend, MdTimer, MdLock, MdSchool,
  MdCode, MdBugReport, MdPause, MdStop
} from 'react-icons/md';

// Enhanced Celebration Animation
const CelebrationAnimation = ({ isVisible, onComplete }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onComplete();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <div className="absolute inset-0">
        {[...Array(150)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 animate-bounce opacity-90"
            style={{
              left: `${Math.random() * 100}%`,
              top: '-10px',
              backgroundColor: [
                '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
                '#8b5cf6', '#06b6d4', '#84cc16', '#f97316',
                '#ec4899', '#14b8a6', '#f59e0b', '#6366f1'
              ][Math.floor(Math.random() * 12)],
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
              transform: `rotate(${Math.random() * 360}deg)`,
              animation: `confettiFall ${2 + Math.random() * 3}s linear infinite`,
            }}
          />
        ))}
      </div>
      
      <div className="absolute top-0 left-0 right-0 flex justify-center animate-slideDown">
        <div className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 text-white p-8 rounded-3xl shadow-2xl mx-4 mt-8 max-w-md text-center transform animate-bounce border-4 border-white/20">
          <div className="text-6xl mb-4 animate-pulse">🎉</div>
          <h2 className="text-3xl font-bold mb-2">
            Congratulations!
          </h2>
          <p className="text-xl mb-3">
            Solution Accepted!
          </p>
          <div className="flex justify-center space-x-4 mb-3">
            <span className="text-2xl animate-spin">⭐</span>
            <span className="text-2xl animate-bounce">🏆</span>
            <span className="text-2xl animate-pulse">🔥</span>
            <span className="text-2xl animate-bounce delay-100">💎</span>
          </div>
          <p className="text-sm opacity-90">
            Excellent work! You've successfully solved this coding problem.
          </p>
          <p className="text-xs opacity-75 mt-2">
            Keep up the momentum and tackle more challenges!
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes confettiFall {
          to {
            transform: translateY(100vh) rotate(360deg);
          }
        }
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.8s ease-out;
        }
      `}</style>
    </div>
  );
};

// Simple Timer Component with Start/Stop/Pause
const Timer = React.forwardRef(({ problemId }, ref) => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalTime, setFinalTime] = useState(null);
  const { user } = useAuth();
  const intervalRef = useRef(null);

  useEffect(() => {
    if (user?.id && problemId) {
      const savedTimer = localStorage.getItem(`timer_${problemId}_${user.id}`);
      if (savedTimer) {
        try {
          const timerData = JSON.parse(savedTimer);
          setTime(timerData.time || 0);
          setIsRunning(timerData.isRunning || false);
          setIsCompleted(timerData.isCompleted || false);
          setFinalTime(timerData.finalTime || null);
        } catch (error) {
          console.error('Error loading timer:', error);
        }
      }
    }
  }, [problemId, user?.id]);

  useEffect(() => {
    if (user?.id && problemId) {
      const timerData = {
        time,
        isRunning,
        isCompleted,
        finalTime,
        lastUpdated: Date.now()
      };
      localStorage.setItem(`timer_${problemId}_${user.id}`, JSON.stringify(timerData));
    }
  }, [time, isRunning, isCompleted, finalTime, problemId, user?.id]);

  useEffect(() => {
    if (isRunning && !isCompleted) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isCompleted]);

  const startTimer = () => {
    if (!isCompleted) {
      setIsRunning(true);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };

  const stopTimer = () => {
    setIsRunning(false);
    setIsCompleted(true);
    setFinalTime(time);
  };

  const resetTimer = () => {
    setTime(0);
    setIsRunning(false);
    setIsCompleted(false);
    setFinalTime(null);
  };

  // Expose methods to parent component
  React.useImperativeHandle(ref, () => ({
    stopTimer,
    resetTimer
  }));

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex items-center space-x-3 px-4 py-2 rounded-lg border ${
      isCompleted ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 
      'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-600'
    }`}>
      <MdTimer className={`w-5 h-5 ${
        isCompleted ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'
      }`} />
      
      <span className={`text-sm font-mono font-bold min-w-[80px] ${
        isCompleted ? 'text-green-700 dark:text-green-300' : 
        isRunning ? 'text-blue-700 dark:text-blue-300' : 
        'text-gray-700 dark:text-gray-300'
      }`}>
        {formatTime(finalTime !== null ? finalTime : time)}
      </span>
      
      {!isCompleted && (
        <div className="flex items-center space-x-1">
          {!isRunning ? (
            <button
              onClick={startTimer}
              className="p-1 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200 rounded transition-colors"
              title="Start Timer"
            >
              <FaPlay className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="p-1 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200 rounded transition-colors"
              title="Pause Timer"
            >
              <MdPause className="w-3 h-3" />
            </button>
          )}
          
          <button
            onClick={resetTimer}
            className="p-1 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 rounded transition-colors"
            title="Reset Timer"
          >
            <HiRefresh className="w-3 h-3" />
          </button>
        </div>
      )}
      
      {isCompleted && (
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-xs text-green-700 dark:text-green-300 font-medium">Solved</span>
        </div>
      )}
      
      {isRunning && !isCompleted && (
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">Running</span>
        </div>
      )}
    </div>
  );
});

// Clean Floating Notes Component - fully functional with proper saving
const ResizableFloatingNotes = ({ problemId, isVisible, onToggle, testCasePanelHeight }) => {
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [position, setPosition] = useState({ x: 20, y: 100 });
  const [size, setSize] = useState({ width: 500, height: 420 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState('');
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [cursorStyle, setCursorStyle] = useState('default');
  const [noteId, setNoteId] = useState(null);
  const [error, setError] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const { user } = useAuth();
  const { showError, showSuccess, showWarning } = useNotification();
  const noteRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const hasLoadedRef = useRef(false);
  const isInitializedRef = useRef(false);

  // Get user ID with fallback
  const getUserId = () => {
    // Try auth context first
    if (user?.id) return user.id;
    if (user?._id) return user._id;
    
    // Fallback to localStorage
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.id || parsedUser?._id;
      }
    } catch (e) {
      console.warn('Failed to parse stored user:', e);
    }
    
    return null;
  };

  // Simplified authentication check
  useEffect(() => {
    const checkAuth = () => {
      const userId = getUserId();
      const token = localStorage.getItem('token');
      
      const isReady = !!(userId && (user || token));
      setAuthReady(isReady);
      
      if (!isReady) {
        setError(userId ? 'Authentication loading...' : 'Please log in to use notes');
      } else {
        setError(null);
      }
      
      return isReady;
    };

    checkAuth();
  }, [user]);

  // Adjust position when test case panel moves
  useEffect(() => {
    if (testCasePanelHeight) {
      const maxY = window.innerHeight - testCasePanelHeight - size.height - 20;
      if (position.y > maxY) {
        setPosition(prev => ({ ...prev, y: Math.max(100, maxY) }));
      }
    }
  }, [testCasePanelHeight, size.height, position.y]);

  // Initialize and load note when component becomes visible
  useEffect(() => {
    const initializeNotes = async () => {
      const userId = getUserId();
      
      if (!userId || !problemId || !isVisible || hasLoadedRef.current || !authReady) {
        return;
      }
      
      hasLoadedRef.current = true;
      isInitializedRef.current = true;
      setLoading(true);
      setError(null);
      
      try {
        // Load position and size from localStorage
        const savedPosition = localStorage.getItem(`notePosition_${problemId}_${userId}`);
        const savedSize = localStorage.getItem(`noteSize_${problemId}_${userId}`);
        
        if (savedPosition) {
          try {
            const parsedPosition = JSON.parse(savedPosition);
            setPosition(parsedPosition);
          } catch (e) {
            console.warn('Failed to parse saved position');
          }
        }
        
        if (savedSize) {
          try {
            const parsedSize = JSON.parse(savedSize);
            setSize(parsedSize);
          } catch (e) {
            console.warn('Failed to parse saved size');
          }
        }

        // Load from localStorage first for immediate display
        const localStorageKey = `note_${problemId}_${userId}`;
        const localNote = localStorage.getItem(localStorageKey);
        
        if (localNote) {
          setNote(localNote);
        }

        // Try to sync with server if we have a token
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const response = await noteApi.getNoteByProblem(problemId);
            
            if (response.success) {
              if (response.data?.note) {
                const serverNote = response.data.note;
                
                // Only update if server note is more recent or local is empty
                const serverTime = new Date(serverNote.updatedAt).getTime();
                const localTime = localStorage.getItem(`note_${problemId}_${userId}_timestamp`);
                const shouldUseServerNote = !localNote || !localTime || serverTime > parseInt(localTime);
                
                if (shouldUseServerNote) {
                  setNote(serverNote.content || '');
                  localStorage.setItem(localStorageKey, serverNote.content || '');
                  localStorage.setItem(`${localStorageKey}_timestamp`, serverTime.toString());
                }
                
                setNoteId(serverNote._id);
                setLastSaved(new Date(serverNote.updatedAt));
              } else {
                setNoteId(null);
              }
            } else {
              setError('Server sync unavailable - using offline mode');
            }
          } catch (serverError) {
            setError('Server unavailable - working offline');
          }
        } else {
          setError('Server sync unavailable - working offline');
        }
      } catch (error) {
        setError('Failed to initialize - working offline');
      } finally {
        setLoading(false);
      }
    };

    // Initialize when auth is ready and component is visible
    if (authReady && isVisible && problemId) {
      initializeNotes();
    } else if (!isVisible) {
      // Reset when component becomes invisible
      hasLoadedRef.current = false;
      isInitializedRef.current = false;
    }
  }, [problemId, isVisible, authReady]);

  // Auto-save functionality
  useEffect(() => {
    const userId = getUserId();
    
    if (!userId || !problemId || loading || !isInitializedRef.current || !authReady) {
      return;
    }

    // Always save to localStorage immediately
    try {
      const localStorageKey = `note_${problemId}_${userId}`;
      localStorage.setItem(localStorageKey, note);
      localStorage.setItem(`${localStorageKey}_timestamp`, Date.now().toString());
    } catch (localError) {
      console.warn('LocalStorage save failed:', localError);
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Save to server after delay (only if note has content and we have auth)
    const token = localStorage.getItem('token');
    if (note.trim() && token) {
      saveTimeoutRef.current = setTimeout(() => {
        saveToServer();
      }, 1500);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [note, problemId, loading, authReady]);

  // Save position and size to localStorage
  useEffect(() => {
    const userId = getUserId();
    if (userId && problemId && isInitializedRef.current) {
      try {
        localStorage.setItem(`notePosition_${problemId}_${userId}`, JSON.stringify(position));
        localStorage.setItem(`noteSize_${problemId}_${userId}`, JSON.stringify(size));
      } catch (error) {
        console.warn('Failed to save position/size:', error);
      }
    }
  }, [position, size, problemId]);

  const saveToServer = async () => {
    const userId = getUserId();
    
    if (!note.trim() || !userId || !problemId || saving || !authReady) {
      return;
    }
    
    setSaving(true);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const noteData = {
        title: `Notes for Problem`,
        content: note,
        tags: ['problem-solving'],
        color: 'blue',
        isPrivate: true
      };

      const response = await noteApi.createOrUpdateNote(problemId, noteData);
      
      if (response.success) {
        if (response.data?.note) {
          setNoteId(response.data.note._id);
          setLastSaved(new Date(response.data.note.updatedAt || Date.now()));
          
          // Update timestamp in localStorage
          const localStorageKey = `note_${problemId}_${userId}`;
          const timestamp = new Date(response.data.note.updatedAt || Date.now()).getTime();
          localStorage.setItem(`${localStorageKey}_timestamp`, timestamp.toString());
        } else {
          setLastSaved(new Date());
        }
        
        if (error && error.includes('offline')) {
          setError(null); // Clear offline error on successful save
        }
      } else {
        const errorMsg = response.message || 'Failed to save note';
        setError('Server save failed - working offline');
        throw new Error(errorMsg);
      }
    } catch (error) {
      setError('Server save failed - working offline');
      console.error('Auto-save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  // Manual save function
  const handleManualSave = async () => {
    const userId = getUserId();
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    if (!note.trim()) {
      showWarning('Cannot save empty note');
      return;
    }

    if (!userId || !authReady) {
      showError('Authentication required to save notes');
      return;
    }

    if (!problemId) {
      showError('Problem ID not found');
      return;
    }
    
    setSaving(true);
    try {
      await saveToServer();
      if (!error || !error.includes('failed')) {
        showSuccess('Note saved successfully!');
      } else {
        showSuccess('Note saved locally (server unavailable)');
      }
    } catch (saveError) {
      showSuccess('Note saved locally (server error)');
    } finally {
      setSaving(false);
    }
  };

  // Clear note function
  const handleClearNote = () => {
    if (window.confirm('Are you sure you want to clear this note?')) {
      const userId = getUserId();
      
      setNote('');
      setNoteId(null);
      setLastSaved(null);
      setError(null);
      
      if (userId && problemId) {
        try {
          localStorage.removeItem(`note_${problemId}_${userId}`);
          localStorage.removeItem(`note_${problemId}_${userId}_timestamp`);
        } catch (error) {
          console.warn('Failed to clear localStorage:', error);
        }
      }
    }
  };

  // Resize and drag handlers
  const getResizeDirection = (e) => {
    if (!noteRef.current) return '';
    
    const rect = noteRef.current.getBoundingClientRect();
    const { clientX, clientY } = e;
    const threshold = 10;
    
    const rightEdge = clientX >= rect.right - threshold;
    const bottomEdge = clientY >= rect.bottom - threshold;
    const leftEdge = clientX <= rect.left + threshold;
    const topEdge = clientY <= rect.top + threshold;
    
    if (rightEdge && bottomEdge) return 'se';
    if (leftEdge && bottomEdge) return 'sw';
    if (rightEdge && topEdge) return 'ne';
    if (leftEdge && topEdge) return 'nw';
    if (rightEdge) return 'e';
    if (bottomEdge) return 's';
    if (leftEdge) return 'w';
    if (topEdge) return 'n';
    
    return '';
  };

  const getCursorStyle = (direction) => {
    switch (direction) {
      case 'n':
      case 's':
        return 'ns-resize';
      case 'e':
      case 'w':
        return 'ew-resize';
      case 'ne':
      case 'sw':
        return 'nesw-resize';
      case 'nw':
      case 'se':
        return 'nwse-resize';
      default:
        return 'default';
    }
  };

  const handleMouseMove = (e) => {
    if (isResizing) {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      
      let newWidth = resizeStart.width;
      let newHeight = resizeStart.height;
      let newX = position.x;
      let newY = position.y;
      
      if (resizeDirection.includes('e')) {
        newWidth = Math.max(400, resizeStart.width + deltaX);
      }
      if (resizeDirection.includes('w')) {
        newWidth = Math.max(400, resizeStart.width - deltaX);
        newX = Math.min(position.x + deltaX, position.x + resizeStart.width - 400);
      }
      if (resizeDirection.includes('s')) {
        newHeight = Math.max(300, resizeStart.height + deltaY);
      }
      if (resizeDirection.includes('n')) {
        newHeight = Math.max(300, resizeStart.height - deltaY);
        newY = Math.min(position.y + deltaY, position.y + resizeStart.height - 300);
      }
      
      const maxWidth = window.innerWidth - newX;
      const maxHeight = window.innerHeight - newY;
      
      setSize({
        width: Math.min(newWidth, maxWidth),
        height: Math.min(newHeight, maxHeight)
      });
      
      if (resizeDirection.includes('w') || resizeDirection.includes('n')) {
        setPosition({ x: newX, y: newY });
      }
    } else if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      const maxX = window.innerWidth - size.width;
      const maxY = window.innerHeight - size.height;
      
      setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
      });
    } else {
      const direction = getResizeDirection(e);
      setCursorStyle(getCursorStyle(direction));
    }
  };

  const handleMouseDown = (e) => {
    if (e.target.closest('.note-content')) return;
    
    const direction = getResizeDirection(e);
    
    if (direction) {
      setIsResizing(true);
      setResizeDirection(direction);
      setResizeStart({
        x: e.clientX,
        y: e.clientY,
        width: size.width,
        height: size.height
      });
    } else {
      if (e.target.closest('.note-header')) {
        setIsDragging(true);
        const rect = noteRef.current.getBoundingClientRect();
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        });
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeDirection('');
    setCursorStyle('default');
  };

  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dragOffset, resizeStart, resizeDirection, size, position]);

  if (!isVisible) return null;

  return (
    <div
      ref={noteRef}
      className="fixed z-40 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-2xl resize-none select-none overflow-hidden"
      style={{ 
        left: position.x, 
        top: position.y,
        width: size.width,
        height: size.height,
        minWidth: '400px',
        minHeight: '300px',
        cursor: cursorStyle
      }}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
    >
      <div 
        className="note-header flex items-center justify-between p-4 bg-yellow-100 dark:bg-yellow-900/30 border-b border-gray-200 dark:border-gray-600 cursor-move rounded-t-lg flex-shrink-0"
        style={{ height: '60px' }}
      >
        <div className="flex items-center space-x-3">
          <MdNotes className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white text-base">
              Quick Notes {!authReady && <span className="text-amber-500 text-xs">(Loading...)</span>}
            </h4>
            <div className="flex items-center space-x-2 text-xs">
              {loading ? (
                <div className="flex items-center space-x-1 text-blue-600 dark:text-blue-400">
                  <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Loading...</span>
                </div>
              ) : saving ? (
                <div className="flex items-center space-x-1 text-blue-600 dark:text-blue-400">
                  <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </div>
              ) : error ? (
                <span className="text-orange-600 dark:text-orange-400" title={error}>
                  ⚠️ {error.length > 25 ? error.substring(0, 25) + '...' : error}
                </span>
              ) : lastSaved ? (
                <span className="text-green-600 dark:text-green-400">
                  ✅ Saved {lastSaved.toLocaleTimeString()}
                </span>
              ) : note.trim() && authReady ? (
                <span className="text-blue-600 dark:text-blue-400">
                  💾 Auto-saving...
                </span>
              ) : authReady ? (
                <span className="text-gray-500 dark:text-gray-400">Start typing to auto-save</span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400">Authenticating...</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={handleManualSave}
            disabled={saving || loading || !note.trim() || !authReady}
            className="p-2 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title={!authReady ? "Authentication required" : "Save now"}
          >
            <MdSave className="w-4 h-4" />
          </button>
          <button
            onClick={handleClearNote}
            disabled={saving || loading || !authReady}
            className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Clear note"
          >
            <MdDelete className="w-4 h-4" />
          </button>
          <button
            onClick={onToggle}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all"
            title="Close notes"
          >
            <MdClose className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="p-4 h-full" style={{ height: 'calc(100% - 60px)' }}>
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Loading your notes...</p>
            </div>
          </div>
        ) : !authReady ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-4xl mb-4">🔄</div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Loading Authentication
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                Please wait while we verify your login status...
              </p>
              <div className="w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          </div>
        ) : (
          <>
            <textarea
              className="note-content w-full resize-none border border-gray-200 dark:border-gray-600 rounded-lg p-4 text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              placeholder="Quick notes for this problem...

💡 Algorithm approach & strategy
🔍 Key insights & observations  
📝 Edge cases to consider
⚡ Time/Space complexity analysis
🐛 Common pitfalls & debugging notes
🔗 Similar problems & patterns
📚 Resources & references

✨ Notes auto-save as you type and sync across devices!"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={loading || !authReady}
              style={{ 
                height: 'calc(100% - 80px)',
                fontSize: '14px',
                lineHeight: '1.5',
                fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace'
              }}
            />
            
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center space-x-3 text-xs text-gray-600 dark:text-gray-400">
                <span className="flex items-center space-x-1">
                  <HiSparkles className="w-3 h-3" />
                  <span>Auto-saves {error && error.includes('offline') ? 'locally' : 'to server'}</span>
                </span>
                {noteId && (!error || !error.includes('offline')) && (
                  <>
                    <span className="text-gray-400">•</span>
                    <span className="flex items-center space-x-1">
                      <HiCheckCircle className="w-3 h-3 text-green-500" />
                      <span>Synced</span>
                    </span>
                  </>
                )}
                {error && error.includes('offline') && (
                  <>
                    <span className="text-gray-400">•</span>
                    <span className="text-orange-500 flex items-center space-x-1">
                      <span>📱</span>
                      <span>Offline</span>
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {note.length} chars
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Notes Toggle Button for Editor - Updated
const NotesToggleButton = ({ onClick, isActive, editorRef, testCasePanelHeight }) => {
  const [position, setPosition] = useState({ bottom: 20, right: 20 });

  useEffect(() => {
    const updatePosition = () => {
      const newBottom = testCasePanelHeight ? testCasePanelHeight + 30 : 20;
      setPosition({ bottom: newBottom, right: 20 });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    return () => window.removeEventListener('resize', updatePosition);
  }, [testCasePanelHeight]);

  return (
    <div className="absolute z-30" style={{ bottom: position.bottom, right: position.right }}>
      <button
        onClick={onClick}
        className={`group p-4 rounded-full shadow-lg transition-all duration-300 border ${
          isActive 
            ? 'bg-violet-600 text-white hover:bg-violet-700 scale-110 border-violet-400' 
            : 'bg-white dark:bg-gray-800 text-violet-600 dark:text-violet-400 hover:text-violet-800 dark:hover:text-violet-200 hover:bg-violet-50 dark:hover:bg-violet-900/20 border-gray-200 dark:border-gray-600'
        } hover:scale-105 transform`}
        title="Toggle Notes (Ctrl+N)"
      >
        <MdNotes className="w-5 h-5 group-hover:animate-bounce" />
      </button>
    </div>
  );
};

// Editor Settings Modal
const EditorSettingsModal = ({ isVisible, onClose, settings, onSettingsChange }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Editor Settings
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <MdClose className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Font Size
            </label>
            <input
              type="range"
              min="10"
              max="24"
              value={settings.fontSize}
              onChange={(e) => onSettingsChange({ ...settings, fontSize: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="text-sm text-gray-500 text-center">{settings.fontSize}px</div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme
            </label>
            <select
              value={settings.theme}
              onChange={(e) => onSettingsChange({ ...settings, theme: e.target.value })}
              className="input-field w-full"
            >
              <option value="vs-dark">Dark</option>
              <option value="light">Light</option>
              <option value="hc-black">High Contrast Dark</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="minimap"
              checked={settings.minimap}
              onChange={(e) => onSettingsChange({ ...settings, minimap: e.target.checked })}
              className="mr-2"
            />
            <label htmlFor="minimap" className="text-sm text-gray-700 dark:text-gray-300">
              Show Minimap
            </label>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="wordWrap"
              checked={settings.wordWrap}
              onChange={(e) => onSettingsChange({ ...settings, wordWrap: e.target.checked })}
              className="mr-2"
            />
            <label htmlFor="wordWrap" className="text-sm text-gray-700 dark:text-gray-300">
              Word Wrap
            </label>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="lineNumbers"
              checked={settings.lineNumbers}
              onChange={(e) => onSettingsChange({ ...settings, lineNumbers: e.target.checked })}
              className="mr-2"
            />
            <label htmlFor="lineNumbers" className="text-sm text-gray-700 dark:text-gray-300">
              Line Numbers
            </label>
          </div>
        </div>
        
        <div className="flex justify-end mt-6">
          <button onClick={onClose} className="bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

// Test Execution Progress Component
const TestExecutionProgress = ({ current, total, isSubmission = false, isVisible }) => {
  if (!isVisible || (current === 0 && total === 0)) return null;

  return (
    <div className="flex items-center space-x-3 p-4 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-lg mb-3">
      <div className="relative">
        <svg className="w-10 h-10" viewBox="0 0 36 36">
          <path
            className="text-gray-200 dark:text-gray-700"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className="text-violet-600 dark:text-violet-400"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray={`${total > 0 ? (current / total) * 100 : 0}, 100`}
            strokeLinecap="round"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-violet-600 dark:text-violet-400">
            {current}/{total}
          </span>
        </div>
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-violet-900 dark:text-violet-100">
          {isSubmission 
            ? `Executing submission... (${current}/${total})` 
            : `Executing on sample test cases... (${current}/${total})`
          }
        </div>
        <div className="text-xs text-violet-700 dark:text-violet-300">
          Please wait while we run your code
        </div>
      </div>
      <div className="animate-spin">
        <svg className="w-6 h-6 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </div>
    </div>
  );
};

// Keyboard Shortcuts Helper
const ShortcutHelper = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            🚀 Keyboard Shortcuts
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <MdClose className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Run Code</span>
            <kbd className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
              Ctrl + Enter
            </kbd>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Submit Code</span>
            <kbd className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
              Ctrl + Shift + Enter
            </kbd>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Toggle Custom Input</span>
            <kbd className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
              Ctrl + I
            </kbd>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Toggle Notes</span>
            <kbd className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
              Ctrl + N
            </kbd>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Show Shortcuts</span>
            <kbd className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
              Ctrl + ?
            </kbd>
          </div>
        </div>
      </div>
    </div>
  );
};

// YouTube Video Player Component
const YouTubePlayer = ({ videoUrl, title }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getYouTubeVideoId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYouTubeVideoId(videoUrl);

  if (!videoId) {
    return (
      <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
        <p className="text-red-600 dark:text-red-400">Invalid YouTube URL</p>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          {title}
        </a>
      </div>
    );
  }

  // Enhanced embed URL with additional parameters for better compatibility
  const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&enablejsapi=1&origin=${window.location.origin}`;

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  if (hasError) {
    return (
      <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
        <h6 className="font-medium text-gray-900 dark:text-white mb-2">{title}</h6>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <div className="flex items-center space-x-2 mb-2">
            <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <span className="text-red-800 dark:text-red-200 font-medium">Video unavailable</span>
          </div>
          <p className="text-red-700 dark:text-red-300 text-sm mb-3">
            This video cannot be embedded. It may be restricted or unavailable.
          </p>
          <div className="flex space-x-2">
            <a
              href={`https://www.youtube.com/watch?v=${videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a2.999 2.999 0 0 0-2.11-2.11C19.505 3.546 12 3.546 12 3.546s-7.505 0-9.388.53A2.999 2.999 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a2.999 2.999 0 0 0 2.11 2.11c1.883.53 9.388.53 9.388.53s7.505 0 9.388-.53a2.999 2.999 0 0 0 2.11-2.11C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              Watch on YouTube
            </a>
            <button
              onClick={() => {
                setHasError(false);
                setIsLoading(true);
              }}
              className="inline-flex items-center px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
      <h6 className="font-medium text-gray-900 dark:text-white mb-2">{title}</h6>
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-200 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-sm">Loading video...</span>
            </div>
          </div>
        )}
        <iframe
          className="absolute inset-0 w-full h-full rounded-lg"
          src={embedUrl}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={handleLoad}
          onError={handleError}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
};


// Updated Editorial Card Component - Videos removed from expanded content
const EditorialCard = ({ editorial, isExpanded, onToggle, onLike, currentUser }) => {
  const [selectedCodeLanguage, setSelectedCodeLanguage] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const { showSuccess, showError } = useNotification();
  
  const isLiked = currentUser && currentUser._id && editorial.likes?.some(like => 
    like && (typeof like === 'string' ? like === currentUser._id : like._id === currentUser._id)
  );

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!currentUser || isLiking) return;
    
    setIsLiking(true);
    try {
      await onLike(editorial._id);
    } catch (error) {
      console.error('Failed to toggle like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      showSuccess('Code copied to clipboard!');
    } catch (err) {
      showError('Failed to copy code');
    }
  };

  return (
    <div className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
      <div className="p-4 bg-gray-50 dark:bg-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
              {editorial.title}
            </h4>
            <span className="px-2 py-1 text-xs bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200 rounded-full">
              {editorial.approach}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {currentUser && (
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium transition-all duration-200 ${
                  isLiked
                    ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50'
                    : 'bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-700 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-red-900/30 dark:hover:text-red-300'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title={isLiked ? 'Unlike this editorial' : 'Like this editorial'}
              >
                {isLiking ? (
                  <div className="loading-spinner w-4 h-4"></div>
                ) : (
                  <svg 
                    className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} 
                    fill={isLiked ? 'currentColor' : 'none'} 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={isLiked ? 0 : 2} 
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                    />
                  </svg>
                )}
                <span className="font-medium">
                  {editorial.likes?.length || 0}
                </span>
              </button>
            )}
            
            <button
              onClick={onToggle}
              className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <svg 
                className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-2">
          <div className="flex space-x-6 text-sm text-gray-600 dark:text-gray-400">
            {editorial.timeComplexity && (
              <span><strong>Time:</strong> {editorial.timeComplexity}</span>
            )}
            {editorial.spaceComplexity && (
              <span><strong>Space:</strong> {editorial.spaceComplexity}</span>
            )}
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <span>By {editorial.author?.name}</span>
            <span className="flex items-center space-x-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{new Date(editorial.createdAt).toLocaleDateString()}</span>
            </span>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* REMOVED: Video Explanations Section - Videos are now shown separately at the top */}

          {/* Content Explanation */}
          <div>
            <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
              <svg className="w-5 h-5 text-violet-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Approach Explanation
            </h5>
            <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
              {editorial.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-2">{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Code Solutions */}
          {editorial.codeSnippets && editorial.codeSnippets.length > 0 && (
            <div>
              <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                Code Solutions
              </h5>
              
              <div className="flex flex-wrap gap-1 mb-3 border-b border-gray-200 dark:border-gray-600">
                {editorial.codeSnippets.map((snippet, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedCodeLanguage(index)}
                    className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                      selectedCodeLanguage === index
                        ? 'border-violet-500 text-violet-600 dark:text-violet-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    {snippet.language.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                <div className="flex justify-between items-center p-3 bg-gray-900 text-white">
                  <span className="text-sm font-mono">
                    {editorial.codeSnippets[selectedCodeLanguage].language}
                  </span>
                  <button
                    onClick={() => copyToClipboard(editorial.codeSnippets[selectedCodeLanguage].code)}
                    className="flex items-center space-x-1 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded transition-colors"
                    title="Copy code"
                  >
                    <FaCopy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="bg-gray-900 p-4 overflow-x-auto">
                  <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                    <code>{editorial.codeSnippets[selectedCodeLanguage].code}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}

          {/* Editorial footer */}
          <div className="pt-3 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span>By {editorial.author?.name}</span>
                <span className="flex items-center space-x-1">
                  <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span>{editorial.likes?.length || 0} likes</span>
                </span>
              </div>
              <span>
                Updated {new Date(editorial.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


// Editorial Management Component  
const EditorialManagementComponent = ({ problemId, onSuccess }) => {
  const { showSuccess, showError, showWarning } = useNotification();
  const [editorials, setEditorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEditorial, setEditingEditorial] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [editorialData, setEditorialData] = useState({
    title: '',
    content: '',
    approach: 'Other',
    timeComplexity: '',
    spaceComplexity: '',
    youtubeLinks: [{ title: '', url: '' }],
    codeSnippets: [{ language: 'javascript', code: '' }]
  });

  useEffect(() => {
    if (problemId) {
      fetchEditorials();
    }
  }, [problemId]);

  const fetchEditorials = async () => {
    setLoading(true);
    try {
      const response = await editorialApi.getEditorialsByProblem(problemId);
      if (response.success) {
        setEditorials(response.data.editorials);
      }
    } catch (error) {
      showError('Failed to fetch editorials');
    } finally {
      setLoading(false);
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
      const response = await editorialApi.createEditorial(problemId, data);
      
      if (response.success) {
        showSuccess('Editorial created successfully!');
        setShowCreateModal(false);
        resetEditorialData();
        fetchEditorials();
        if (onSuccess) onSuccess();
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
        fetchEditorials();
        if (onSuccess) onSuccess();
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
        fetchEditorials();
        if (onSuccess) onSuccess();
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

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
        <div className="h-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Editorial Management
        </h3>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
        >
          <FaPlus className="mr-1 inline" />
          Create Editorial
        </button>
      </div>
      
      {editorials.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">💡</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No editorials yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create the first editorial for this problem.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Create Editorial
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {editorials.map((editorial) => (
            <div key={editorial._id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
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
                  <button
                    onClick={() => startEdit(editorial)}
                    className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1 rounded text-sm transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEditorial(editorial._id, editorial.title)}
                    className="text-red-600 hover:text-red-800 p-2"
                  >
                    <FaTrash />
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
                    <button type="button" onClick={addYouTubeLink} className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1 rounded text-sm transition-colors">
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
                    <button type="button" onClick={addCodeSnippet} className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1 rounded text-sm transition-colors">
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
                          className="w-full h-40 resize-none p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-900 text-green-400 font-mono text-sm"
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
                    className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="bg-violet-600 hover:bg-violet-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? (
                      <>
                        <div className="loading-spinner w-4 h-4"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingEditorial ? 'Update Editorial' : 'Create Editorial'}</span>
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

// Submission Detail Modal Component
const SubmissionDetailModal = ({ submission, onClose }) => {
  const [submissionDetails, setSubmissionDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const response = await submissionApi.getSubmission(submission._id);
        if (response.success) {
          setSubmissionDetails(response.data.submission);
        }
      } catch (error) {
        console.error('Failed to fetch submission details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [submission._id]);

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'Accepted': return 'text-green-600 dark:text-green-400';
      case 'Wrong Answer': return 'text-red-600 dark:text-red-400';
      case 'Time Limit Exceeded': return 'text-yellow-600 dark:text-yellow-400';
      case 'Memory Limit Exceeded': return 'text-orange-600 dark:text-orange-400';
      case 'Runtime Error': return 'text-red-600 dark:text-red-400';
      case 'Compilation Error': return 'text-red-600 dark:text-red-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getVerdictIcon = (verdict) => {
    switch (verdict) {
      case 'Accepted': return '✅';
      case 'Wrong Answer': return '❌';
      case 'Time Limit Exceeded': return '⏰';
      case 'Memory Limit Exceeded': return '💾';
      case 'Runtime Error': return '💥';
      case 'Compilation Error': return '🔧';
      default: return '❓';
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-5 border w-full max-w-6xl shadow-lg rounded-md bg-white dark:bg-gray-800 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Submission Details
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </div>
        ) : submissionDetails ? (
          <div className="space-y-6">
            {/* Submission Header */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="text-center">
                  <div className="text-3xl mb-2">
                    {getVerdictIcon(submissionDetails.verdict)}
                  </div>
                  <div className={`text-xl font-bold mb-1 ${getVerdictColor(submissionDetails.verdict)}`}>
                    {submissionDetails.verdict}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(submissionDetails.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {submissionDetails.language?.toUpperCase()}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Programming Language
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    {submissionDetails.testCasesPassed || 0}/{submissionDetails.totalTestCases || 0}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Test Cases Passed
                  </div>
                </div>
              </div>
            </div>

            {/* Execution Stats */}
            {(submissionDetails.executionTime || submissionDetails.memoryUsed) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {submissionDetails.executionTime && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="flex items-center">
                      <HiClock className="text-blue-600 dark:text-blue-400 mr-2" />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {submissionDetails.executionTime}ms
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Execution Time
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {submissionDetails.memoryUsed && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                    <div className="flex items-center">
                      <HiCube className="text-green-600 dark:text-green-400 mr-2" />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {submissionDetails.memoryUsed}KB
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Memory Used
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Code */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Submitted Code
              </h4>
              <div className="bg-gray-900 rounded-lg overflow-hidden">
                <div className="flex justify-between items-center p-3 bg-gray-800 text-white">
                  <span className="text-sm font-mono">
                    {submissionDetails.language}
                  </span>
                  <button
                    onClick={() => navigator.clipboard.writeText(submissionDetails.code)}
                    className="flex items-center space-x-1 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded transition-colors"
                    title="Copy code"
                  >
                    <FaCopy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="p-4 overflow-x-auto">
                  <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                    <code>{submissionDetails.code}</code>
                  </pre>
                </div>
              </div>
            </div>

            {/* Test Case Results */}
            {submissionDetails.testResults && submissionDetails.testResults.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Test Case Results
                </h4>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {submissionDetails.testResults.map((result, index) => (
                    <div key={index} className={`p-3 rounded-lg border ${
                      result.passed 
                        ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
                        : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                    }`}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          Test Case {index + 1}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          result.passed 
                            ? 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200'
                            : 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200'
                        }`}>
                          {result.passed ? '✅ PASS' : '❌ FAIL'}
                        </span>
                      </div>
                      
                      {result.input && (
                        <div className="mt-2">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Input:</div>
                          <pre className="text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded font-mono mt-1">
                            {result.input}
                          </pre>
                        </div>
                      )}
                      
                      {result.expectedOutput && (
                        <div className="mt-2">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Expected:</div>
                          <pre className="text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded font-mono mt-1">
                            {result.expectedOutput}
                          </pre>
                        </div>
                      )}
                      
                      {result.actualOutput !== undefined && (
                        <div className="mt-2">
                          <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Your Output:</div>
                          <pre className={`text-sm p-2 rounded font-mono mt-1 ${
                            result.passed
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                              : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                          }`}>
                            {result.actualOutput || 'No output'}
                          </pre>
                        </div>
                      )}
                      
                      {result.error && (
                        <div className="mt-2">
                          <div className="text-sm font-medium text-red-700 dark:text-red-300">Error:</div>
                          <pre className="text-sm bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 p-2 rounded font-mono mt-1">
                            {result.error}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button 
                onClick={onClose} 
                className="bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-red-600 dark:text-red-400">
              Failed to load submission details
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Main ProblemPage Component
const ProblemPage = () => {
  const { problemId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showSuccess, showError, showWarning } = useNotification();
  const editorRef = useRef(null);
  const timerRef = useRef(null);
  
  const [problem, setProblem] = useState(null);
  const [editorials, setEditorials] = useState([]);
  const [userSubmissions, setUserSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasSubmittedBefore, setHasSubmittedBefore] = useState(false);
  
  // Code editor state with auto-save
  const [language, setLanguage] = useState('cpp');
  const [starterCode, setStarterCode] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [customOutput, setCustomOutput] = useState('');
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [visibleTestCases, setVisibleTestCases] = useState([]);
  const [selectedTestCase, setSelectedTestCase] = useState(0);
  const [showTestResults, setShowTestResults] = useState(false);
  
  // Execution progress state
  const [executionProgress, setExecutionProgress] = useState({ current: 0, total: 0 });
  const [submissionProgress, setSubmissionProgress] = useState({ current: 0, total: 0 });
  
  // Notes state
  const [showNotes, setShowNotes] = useState(false);
  
  // UI state
  const [activeTab, setActiveTab] = useState('description');
  const [showHints, setShowHints] = useState([]);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [expandedEditorials, setExpandedEditorials] = useState({});
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  
  // Editor settings
  const [showEditorSettings, setShowEditorSettings] = useState(false);
  const [editorSettings, setEditorSettings] = useState({
    fontSize: 14,
    theme: 'vs-dark',
    minimap: false,
    wordWrap: true,
    lineNumbers: true
  });
  
  // Test case panel height for responsive notes
  const [testCasePanelHeight, setTestCasePanelHeight] = useState(0);
  const testCasePanelRef = useRef(null);

  // Get available languages from problem templates
  const getAvailableLanguages = () => {
    if (!problem?.codeTemplates) return [];
    return problem.codeTemplates.map(template => ({
      value: template.language,
      name: template.language.toUpperCase()
    }));
  };

  // Monitor test case panel height
  useEffect(() => {
    const updatePanelHeight = () => {
      if (testCasePanelRef.current) {
        setTestCasePanelHeight(testCasePanelRef.current.offsetHeight);
      }
    };

    const resizeObserver = new ResizeObserver(updatePanelHeight);
    if (testCasePanelRef.current) {
      resizeObserver.observe(testCasePanelRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  // Auto-save functionality
  const saveCodeToStorage = useCallback((lang, starterCodeContent) => {
    if (user?.id && problemId) {
      const key = `starter_${problemId}_${user.id}_${lang}`;
      localStorage.setItem(key, starterCodeContent);
      console.log('💾 Saved starter code for', lang);
    }
  }, [user?.id, problemId]);

  const loadCodeFromStorage = useCallback((lang, defaultStarterCode) => {
    if (user?.id && problemId) {
      const key = `starter_${problemId}_${user.id}_${lang}`;
      const savedCode = localStorage.getItem(key);
      return savedCode || defaultStarterCode;
    }
    return defaultStarterCode;
  }, [user?.id, problemId]);

  // Load editor settings
  useEffect(() => {
    const savedSettings = localStorage.getItem('editorSettings');
    if (savedSettings) {
      try {
        setEditorSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Failed to load editor settings:', error);
      }
    }
  }, []);

  // Save editor settings
  const handleEditorSettingsChange = (newSettings) => {
    setEditorSettings(newSettings);
    localStorage.setItem('editorSettings', JSON.stringify(newSettings));
  };

  // Auto-save starter code every 2 seconds
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (starterCode && user?.id) {
        saveCodeToStorage(language, starterCode);
      }
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, [starterCode, language, saveCodeToStorage, user?.id]);

  // Load starter code when language changes  
  useEffect(() => {
    if (problem && language && problem.codeTemplates) {
      const template = problem.codeTemplates.find(t => t.language === language);
      if (template) {
        console.log('🔄 Loading templates for', language);
        
        const savedStarterCode = loadCodeFromStorage(language, template.starterCode || '');
        console.log('💾 Loaded starter code:', {
          saved: !!localStorage.getItem(`starter_${problemId}_${user?.id}_${language}`),
          content: savedStarterCode?.substring(0, 100) + '...'
        });
        
        setStarterCode(savedStarterCode);
      } else {
        console.error('❌ No template found for language:', language);
      }
    }
  }, [language, problem, loadCodeFromStorage, problemId, user?.id]);

  // Auto-save language preference
  useEffect(() => {
    if (user?.id && problemId) {
      localStorage.setItem(`language_${problemId}_${user.id}`, language);
    }
  }, [language, user?.id, problemId]);

  // Load saved language preference
  useEffect(() => {
    if (user?.id && problemId && problem?.codeTemplates) {
      const savedLanguage = localStorage.getItem(`language_${problemId}_${user.id}`);
      if (savedLanguage && problem.codeTemplates.some(t => t.language === savedLanguage)) {
        setLanguage(savedLanguage);
      } else if (problem.codeTemplates.length > 0) {
        setLanguage(problem.codeTemplates[0].language);
      }
    }
  }, [user?.id, problemId, problem?.codeTemplates]);

  // Enhanced handleRunCode with proper compilation vs runtime error detection
  const handleRunCode = async () => {
    if (!starterCode.trim()) {
      showWarning('Please write some code first');
      return;
    }

    setIsRunning(true);
    setTestResults(null);
    setCustomOutput('');
    setShowTestResults(true);
    setExecutionProgress({ current: 0, total: visibleTestCases.length });

    try {
      if (useCustomInput) {
        const formattedInput = customInput
          .replace(/\\n/g, '\n')
          .replace(/\\t/g, '\t')
          .trim();
        
        const response = await problemApi.executeCode(
          starterCode, 
          language, 
          formattedInput,
          problemId
        );
        
        if (response.data?.error) {
          // Enhanced error classification
          const errorMessage = response.data.error;
          let errorType = 'Runtime Error';
          
          // Check for compilation errors with specific patterns
          if (
            errorMessage.includes('error:') || 
            errorMessage.includes('compilation') ||
            errorMessage.includes('Line') && errorMessage.includes('Char') ||
            errorMessage.includes('non-void function does not return') ||
            errorMessage.includes('expected') ||
            errorMessage.includes('undeclared') ||
            errorMessage.includes('syntax error') ||
            errorMessage.includes('parse error') ||
            errorMessage.includes('invalid syntax') ||
            errorMessage.includes('SyntaxError') ||
            errorMessage.includes('IndentationError') ||
            errorMessage.includes('NameError') && errorMessage.includes('not defined') ||
            errorMessage.includes('cannot find symbol') ||
            errorMessage.includes('incompatible types') ||
            errorMessage.includes('method not found') ||
            errorMessage.includes('class not found') ||
            errorMessage.includes('Compilation failed') ||
            errorMessage.includes('compilation terminated') ||
            errorMessage.includes('fatal error') ||
            errorMessage.includes('redefinition') ||
            errorMessage.includes('undefined reference') ||
            errorMessage.includes('multiple definition') ||
            errorMessage.includes('no matching function') ||
            errorMessage.includes('incomplete type') ||
            errorMessage.includes('invalid use of')
          ) {
            errorType = 'Compilation Error';
          }
          
          setCustomOutput('');
          setTestResults({
            results: [{
              testCase: 1,
              testCaseIndex: 0,
              input: customInput,
              expectedOutput: '',
              actualOutput: '',
              passed: false,
              error: errorMessage,
              errorType: errorType
            }],
            passed: 0,
            total: 1,
            completed: 1,
            hasError: true,
            hasCompilationError: errorType === 'Compilation Error',
            hasRuntimeError: errorType === 'Runtime Error'
          });
        } else {
          setCustomOutput(response.data?.output || 'No output');
        }
        setExecutionProgress({ current: 0, total: 0 });
      } else {
        const totalTestCases = visibleTestCases.length;
        const results = [];
        
        if (totalTestCases > 0) {
          for (let index = 0; index < visibleTestCases.length; index++) {
            const tc = visibleTestCases[index];
            setExecutionProgress({ current: index, total: totalTestCases });
            
            try {
              const formattedTestInput = tc.input
                .replace(/\\n/g, '\n')
                .replace(/\\t/g, '\t')
                .trim();
              
              const response = await problemApi.executeCode(
                starterCode, 
                language, 
                formattedTestInput,
                problemId
              );
              
              let actualOutput = '';
              let errorMessage = null;
              let errorType = null;
              let passed = false;
              
              if (response.data?.error) {
                const error = response.data.error;
                
                // Enhanced compilation error detection
                if (
                  error.includes('error:') || 
                  error.includes('compilation') ||
                  error.includes('Line') && error.includes('Char') ||
                  error.includes('non-void function does not return') ||
                  error.includes('expected') ||
                  error.includes('undeclared') ||
                  error.includes('syntax error') ||
                  error.includes('parse error') ||
                  error.includes('invalid syntax') ||
                  error.includes('SyntaxError') ||
                  error.includes('IndentationError') ||
                  error.includes('NameError') && error.includes('not defined') ||
                  error.includes('cannot find symbol') ||
                  error.includes('incompatible types') ||
                  error.includes('method not found') ||
                  error.includes('class not found') ||
                  error.includes('Compilation failed') ||
                  error.includes('compilation terminated') ||
                  error.includes('fatal error') ||
                  error.includes('redefinition') ||
                  error.includes('undefined reference') ||
                  error.includes('multiple definition') ||
                  error.includes('no matching function') ||
                  error.includes('incomplete type') ||
                  error.includes('invalid use of')
                ) {
                  errorType = 'Compilation Error';
                } else {
                  errorType = 'Runtime Error';
                }
                
                errorMessage = error;
              } else {
                actualOutput = (response.data?.output || '').toString().trim();
                const expectedOutput = tc.expectedOutput.toString().trim();
                passed = actualOutput === expectedOutput;
              }
              
              results.push({
                testCase: index + 1,
                testCaseIndex: index,
                input: tc.input,
                expectedOutput: tc.expectedOutput,
                actualOutput: actualOutput,
                passed: passed,
                error: errorMessage,
                errorType: errorType,
                executionTime: response.data?.executionTime || null,
                memoryUsed: response.data?.memoryUsed || null
              });
              
              // Stop on first compilation error
              if (errorType === 'Compilation Error') {
                setTestResults({
                  results: [results[0]],
                  passed: 0,
                  total: 1,
                  completed: 1,
                  hasError: true,
                  hasCompilationError: true,
                  hasRuntimeError: false
                });
                setExecutionProgress({ current: 0, total: 0 });
                return;
              }
              
            } catch (error) {
              results.push({
                testCase: index + 1,
                testCaseIndex: index,
                input: tc.input,
                expectedOutput: tc.expectedOutput,
                actualOutput: '',
                passed: false,
                error: error.message || 'Execution failed',
                errorType: 'System Error'
              });
            }
            
            setExecutionProgress({ current: index + 1, total: totalTestCases });
          }
          
          const passedCount = results.filter(r => r.passed).length;
          const hasCompilationError = results.some(r => r.errorType === 'Compilation Error');
          const hasRuntimeError = results.some(r => r.errorType === 'Runtime Error');
          
          setTestResults({
            results,
            passed: passedCount,
            total: totalTestCases,
            completed: totalTestCases,
            hasError: hasCompilationError || hasRuntimeError,
            hasCompilationError,
            hasRuntimeError
          });
          
          setTimeout(() => {
            setExecutionProgress({ current: 0, total: 0 });
          }, 1000);
        }
      }
    } catch (error) {
      console.error('❌ Execution failed:', error);
      showError('Execution failed: ' + error.message);
      setExecutionProgress({ current: 0, total: 0 });
    } finally {
      setIsRunning(false);
    }
  };

  // Enhanced handleSubmitSolution with timer completion
  const handleSubmitSolution = async () => {
    if (!starterCode.trim()) {
      showWarning('Please write some code first');
      return;
    }

    setIsSubmitting(true);
    setSubmissionProgress({ current: 0, total: problem?.testCases?.length || 0 });
    
    const progressInterval = setInterval(() => {
      setSubmissionProgress(prev => {
        if (prev.current < prev.total) {
          return { ...prev, current: prev.current + 1 };
        }
        return prev;
      });
    }, 200);
    
    try {
      const response = await problemApi.submitSolution(problemId, starterCode, language);
      
      clearInterval(progressInterval);
      setSubmissionProgress({ current: 0, total: 0 });
      
      if (response.success) {
        const { submission } = response.data;
        
        if (submission.verdict === 'Accepted') {
          // Stop the timer and show completion time
          if (timerRef.current && timerRef.current.stopTimer) {
            timerRef.current.stopTimer();
          }
          
          setShowCelebration(true);
          
          if (hasSubmittedBefore) {
            showSuccess('🎉 Solution accepted!');
          } else {
            showSuccess(`🎉 Accepted! You earned ${problem.xpReward} XP!`);
          }
        } else {
          showError(`${submission.verdict}. Check the details for more information.`);
        }
        
        fetchProblemData();
      }
    } catch (error) {
      clearInterval(progressInterval);
      showError(error.message || 'Submission failed');
      setSubmissionProgress({ current: 0, total: 0 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGetHint = async (hintIndex) => {
    try {
      const response = await problemApi.getHint(problemId, hintIndex);
      
      if (response.success) {
        setShowHints(prev => [...prev, hintIndex]);
        showWarning(`Hint revealed! ${response.data.xpCost} XP deducted.`);
      }
    } catch (error) {
      showError(error.message || 'Failed to get hint');
    }
  };

  const handleViewSubmissionDetails = (submission) => {
    setSelectedSubmission(submission);
    setShowSubmissionModal(true);
  };

  const handleCloseSubmissionModal = () => {
    setShowSubmissionModal(false);
    setSelectedSubmission(null);
  };

  const toggleEditorial = (editorialId) => {
    setExpandedEditorials(prev => ({
      ...prev,
      [editorialId]: !prev[editorialId]
    }));
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleEditorialLike = async (editorialId) => {
    try {
      const response = await editorialApi.toggleLike(editorialId);
      
      if (response.success) {
        setEditorials(prevEditorials => 
          prevEditorials.map(editorial => 
            editorial._id === editorialId 
              ? {
                  ...editorial,
                  likes: response.data.liked 
                    ? [...(editorial.likes || []), user._id]
                    : (editorial.likes || []).filter(likeId => {
                        if (!likeId) return false;
                        if (typeof likeId === 'string') {
                          return likeId !== user._id;
                        }
                        return likeId._id !== user._id;
                      })
                }
              : editorial
          )
        );
        
        showSuccess(response.message);
      }
    } catch (error) {
      showError(error.message || 'Failed to update like status');
    }
  };

  // Enhanced keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInEditor = e.target.closest('.monaco-editor') || 
                         document.activeElement.closest('.monaco-editor');
      
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            if (e.shiftKey) {
              if (!isSubmitting && !buttonsDisabled) {
                handleSubmitSolution();
              }
            } else {
              if (!isRunning && !buttonsDisabled) {
                handleRunCode();
              }
            }
            break;
          case 'i':
            if (!isInEditor) {
              e.preventDefault();
              setUseCustomInput(!useCustomInput);
            }
            break;
          case 'n':
            if (!isInEditor) {
              e.preventDefault();
              setShowNotes(!showNotes);
            }
            break;
          case '/':
          case '?':
            if (!isInEditor) {
              e.preventDefault();
              setShowShortcuts(true);
            }
            break;
          default:
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [useCustomInput, showNotes, isRunning, isSubmitting]);

  useEffect(() => {
    if (problemId) {
      fetchProblemData();
    }
  }, [problemId]);

  useEffect(() => {
    if (problem && problem.testCases) {
      const visible = problem.testCases.filter(tc => !tc.isHidden);
      setVisibleTestCases(visible);
    }
  }, [problem]);

  const fetchProblemData = async () => {
    setLoading(true);
    try {
      const [problemResponse, editorialResponse] = await Promise.all([
        problemApi.getProblem(problemId),
        editorialApi.getEditorialsByProblem(problemId).catch(() => ({ success: false }))
      ]);

      if (problemResponse.success) {
        setProblem(problemResponse.data.problem);
        setUserSubmissions(problemResponse.data.userSubmissions || []);
        
        const acceptedSubmissions = problemResponse.data.userSubmissions?.filter(sub => sub.verdict === 'Accepted') || [];
        setHasSubmittedBefore(acceptedSubmissions.length > 0);
      }

      if (editorialResponse.success) {
        setEditorials(editorialResponse.data.editorials);
      }
    } catch (error) {
      showError('Failed to fetch problem details');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300';
      case 'Medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Hard': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getVerdictColor = (verdict) => {
    switch (verdict) {
      case 'Accepted': return 'text-green-600 dark:text-green-400';
      case 'Wrong Answer': return 'text-red-600 dark:text-red-400';
      case 'Time Limit Exceeded': return 'text-yellow-600 dark:text-yellow-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  // Determine if buttons should be disabled
  const buttonsDisabled = isRunning || isSubmitting || executionProgress.current > 0 || submissionProgress.current > 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="flex h-screen">
          <div className="w-1/2 p-6 animate-pulse">
            <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-6"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3"></div>
          </div>
          <div className="w-1/2 p-6 animate-pulse">
            <div className="h-80 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📚</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Problem not found</h1>
          <p className="text-gray-600 dark:text-gray-400">The problem you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const availableLanguages = getAvailableLanguages();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <PanelGroup direction="horizontal">
        {/* Left Panel - Problem Details */}
        <Panel defaultSize={50} minSize={30}>
          <div className="h-screen flex flex-col border-r border-gray-200 dark:border-gray-700 overflow-hidden">
            {/* Problem Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleBack}
                    className="p-2 text-lg text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Go back"
                  >
                    <FaArrowLeft />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {problem.title}
                    </h1>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {user && ['Admin', 'Developer'].includes(user.role) && (
                    <a href={`/admin/problems/${problem._id}/edit`} className="bg-violet-600 hover:bg-violet-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm">
                      <FaEdit className="mr-1" />
                      Edit
                    </a>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-4 mb-4">
                <span className={`px-3 py-1 text-sm font-medium rounded-full ${getDifficultyColor(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
                <div className="flex items-center space-x-1 text-green-600 dark:text-green-400 font-medium">
                  <FaStar />
                  <span>+{problem.xpReward} XP</span>
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {problem.successRate?.toFixed(1)}% Success Rate
                </span>
              </div>

              {problem.tags && problem.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {problem.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 text-xs bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-200 rounded">
                      <FaTag className="mr-1 inline" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
              <nav className="flex space-x-6 px-6">
                {[
                  { id: 'description', name: 'Description' },
                  { id: 'editorial', name: 'Editorial' },
                  { id: 'submissions', name: 'Submissions' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-violet-500 text-violet-600 dark:text-violet-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab.name}
                    {tab.id === 'submissions' && userSubmissions.length > 0 && (
                      <span className="ml-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full text-xs">
                        {userSubmissions.length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-800">
              {activeTab === 'description' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Problem Statement
                    </h3>
                    <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300">
                      {problem.statement.split('\n').map((paragraph, index) => (
                        <p key={index} className="mb-3">{paragraph}</p>
                      ))}
                    </div>
                  </div>

                  {problem.examples && problem.examples.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Examples
                      </h3>
                      <div className="space-y-4">
                        {problem.examples.map((example, index) => (
                          <div key={index} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                            <div className="grid grid-cols-1 gap-4">
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Input:</h4>
                                <pre className="bg-white dark:bg-gray-800 p-3 rounded text-sm overflow-x-auto font-mono">
                                  {example.input}
                                </pre>
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Output:</h4>
                                <pre className="bg-white dark:bg-gray-800 p-3 rounded text-sm overflow-x-auto font-mono">
                                  {example.output}
                                </pre>
                              </div>
                            </div>
                            {example.explanation && (
                              <div className="mt-3">
                                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Explanation:</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{example.explanation}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {problem.constraints && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Constraints
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono">
                          {problem.constraints}
                        </pre>
                      </div>
                    </div>
                  )}

                  {problem.hints && problem.hints.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Hints
                      </h3>
                      <div className="space-y-3">
                        {problem.hints.map((hint, index) => (
                          <div key={index} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                            {showHints.includes(index) ? (
                              <div className="text-sm text-gray-700 dark:text-gray-300">
                                <strong className="flex items-center space-x-2 mb-2">
                                  <FaLightbulb className="text-yellow-500" />
                                  <span>Hint {index + 1}:</span>
                                </strong> 
                                {hint.content}
                              </div>
                            ) : (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2">
                                  <FaLightbulb />
                                  <span>Hint {index + 1} available</span>
                                </span>
                                <button
                                  onClick={() => handleGetHint(index)}
                                  className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-3 py-1 rounded text-sm font-medium hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
                                >
                                  Show (-{hint.xpCost} XP)
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'editorial' && (
  <div className="space-y-4">
    {user && ['Admin', 'Developer'].includes(user.role) ? (
      <div className="space-y-6">
        <EditorialManagementComponent
          problemId={problemId}
          onSuccess={() => fetchProblemData()}
        />

        {editorials.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            {/* VIDEO SECTION: show all video explanations at top */}
            {(() => {
              const allVideos = [];
              editorials.forEach(ed => {
                if (ed.youtubeLinks && ed.youtubeLinks.length > 0) {
                  ed.youtubeLinks.forEach(video =>
                    allVideos.push({
                      ...video,
                      editorialId: ed._id,
                      editorialTitle: ed.title,
                    })
                  );
                }
              });
              if (allVideos.length === 0) return null;
              return (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Video Explanations
                  </h3>
                  <div className="space-y-4">
                    {allVideos.map((video, idx) => (
                      <div key={video.url + idx}>
                        <YouTubePlayer videoUrl={video.url} title={video.title || video.editorialTitle} />
                        <div className="text-xs text-gray-500 mt-1">
                          {video.editorialTitle && `From: ${video.editorialTitle}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
            {/* APPROACHES AS BEFORE (EditorialCards) */}
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 mt-8">
              Published Editorials
            </h3>
            <div className="space-y-4">
              {editorials.map(editorial => (
                <EditorialCard
                  key={editorial._id}
                  editorial={editorial}
                  isExpanded={expandedEditorials[editorial._id]}
                  onToggle={() => toggleEditorial(editorial._id)}
                  onLike={handleEditorialLike}
                  currentUser={user}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    ) : (
      <>
        {editorials.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No editorials available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Editorials will be available after you solve the problem.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* VIDEO SECTION for user view */}
            {(() => {
              const allVideos = [];
              editorials.forEach(ed => {
                if (ed.youtubeLinks && ed.youtubeLinks.length > 0) {
                  ed.youtubeLinks.forEach(video =>
                    allVideos.push({
                      ...video,
                      editorialId: ed._id,
                      editorialTitle: ed.title,
                    })
                  );
                }
              });
              if (allVideos.length === 0) return null;
              return (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Video Explanations
                  </h3>
                  <div className="space-y-4">
                    {allVideos.map((video, idx) => (
                      <div key={video.url + idx}>
                        <YouTubePlayer videoUrl={video.url} title={video.title || video.editorialTitle} />
                        
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
            {/* APPROACHES AS BEFORE */}
            {editorials.map(editorial => (
              <EditorialCard
                key={editorial._id}
                editorial={editorial}
                isExpanded={expandedEditorials[editorial._id]}
                onToggle={() => toggleEditorial(editorial._id)}
                onLike={handleEditorialLike}
                currentUser={user}
              />
            ))}
          </div>
        )}
      </>
    )}
  </div>
)}


              {activeTab === 'submissions' && (
                <div className="space-y-3">
                  {userSubmissions.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-4xl mb-4">📝</div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        No submissions yet
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Submit your solution to see your submission history.
                      </p>
                    </div>
                  ) : (
                    userSubmissions.map((submission) => (
                      <div key={submission._id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-medium ${getVerdictColor(submission.verdict)}`}>
                            {submission.verdict}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(submission.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 text-sm text-gray-600 dark:text-gray-400">
                            <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-xs">
                              {submission.language?.toUpperCase()}
                            </span>
                            {submission.executionTime && (
                              <span className="text-xs">⏱ {submission.executionTime}ms</span>
                            )}
                            {submission.memoryUsed && (
                              <span className="text-xs">💾 {submission.memoryUsed}KB</span>
                            )}
                          </div>
                          <button
                            onClick={() => handleViewSubmissionDetails(submission)}
                            className="text-violet-600 hover:text-violet-800 dark:text-violet-400 dark:hover:text-violet-300 font-medium hover:underline focus:outline-none focus:underline text-sm transition-colors"
                          >
                            <FaEye className="mr-1 inline" />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className="w-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors cursor-col-resize" />

        {/* Right Panel - LeetCode Style Editor with Test Cases */}
        <Panel defaultSize={50} minSize={30}>
          <PanelGroup direction="vertical">
            {/* Code Editor */}
            <Panel defaultSize={70} minSize={40}>
              <div className="h-full flex flex-col relative bg-white dark:bg-gray-900">
                {/* LeetCode-style Editor Header */}
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex-shrink-0">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={buttonsDisabled}
                      >
                        {availableLanguages.map((lang) => (
                          <option key={lang.value} value={lang.value}>
                            {lang.name}
                          </option>
                        ))}
                      </select>

                      <Timer ref={timerRef} problemId={problemId} />

                      <button
                        onClick={() => setShowShortcuts(true)}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 rounded transition-colors"
                        title="Keyboard Shortcuts (Ctrl+?)"
                      >
                        <FaKeyboard className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setShowEditorSettings(true)}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 rounded transition-colors"
                        title="Editor Settings"
                      >
                        <MdSettings className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleRunCode}
                        disabled={buttonsDisabled}
                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors flex items-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Run Code (Ctrl+Enter)"
                      >
                        {(isRunning || executionProgress.current > 0) && <div className="loading-spinner w-4 h-4"></div>}
                        <MdPlayArrow className="w-4 h-4" />
                        <span>
                          {isRunning || executionProgress.current > 0 ? 'Running...' : 'Run'}
                        </span>
                      </button>
                      <button
                        onClick={handleSubmitSolution}
                        disabled={buttonsDisabled}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Submit Code (Ctrl+Shift+Enter)"
                      >
                        {(isSubmitting || submissionProgress.current > 0) && <div className="loading-spinner w-4 h-4"></div>}
                        <MdSend className="w-4 h-4" />
                        <span>
                          {isSubmitting || submissionProgress.current > 0 ? 'Submitting...' : 'Submit'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Progress indicators */}
                  <TestExecutionProgress 
                    current={executionProgress.current} 
                    total={executionProgress.total} 
                    isSubmission={false}
                    isVisible={executionProgress.current > 0}
                  />
                  
                  <TestExecutionProgress 
                    current={submissionProgress.current} 
                    total={submissionProgress.total} 
                    isSubmission={true}
                    isVisible={submissionProgress.current > 0}
                  />
                </div>

                {/* LeetCode-style Monaco Editor */}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    language={language === 'cpp' ? 'cpp' : language}
                    value={starterCode}
                    onChange={(value) => setStarterCode(value || '')}
                    theme={editorSettings.theme}
                    options={{
                      minimap: { enabled: editorSettings.minimap },
                      fontSize: editorSettings.fontSize,
                      lineNumbers: editorSettings.lineNumbers ? 'on' : 'off',
                      roundedSelection: false,
                      scrollBeyondLastLine: true,
                      automaticLayout: true,
                      wordWrap: editorSettings.wordWrap ? 'on' : 'off',
                      tabSize: 2,
                      insertSpaces: true,
                      scrollbar: {
                        vertical: 'auto',
                        horizontal: 'auto',
                        verticalScrollbarSize: 14,
                        horizontalScrollbarSize: 14,
                        verticalSliderSize: 14,
                        horizontalSliderSize: 14
                      },
                      suggest: {
                        showKeywords: true,
                        showSnippets: true,
                      },
                      quickSuggestions: true,
                      parameterHints: {
                        enabled: true
                      }
                    }}
                    onMount={(editor) => {
                      editorRef.current = editor;
                      setTimeout(() => {
                        editor.focus();
                        if (starterCode && starterCode.includes('// Write your code here')) {
                          const lines = starterCode.split('\n');
                          const lineIndex = lines.findIndex(line => line.includes('// Write your code here'));
                          if (lineIndex >= 0) {
                            editor.setPosition({ lineNumber: lineIndex + 2, column: 9 });
                          }
                        }
                      }, 100);
                    }}
                  />
                </div>
                
                {/* Floating Notes Toggle Button */}
                <NotesToggleButton
                  onClick={() => setShowNotes(!showNotes)}
                  isActive={showNotes}
                  editorRef={editorRef}
                  testCasePanelHeight={testCasePanelHeight}
                />
              </div>
            </Panel>

            <PanelResizeHandle className="h-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors cursor-row-resize" />

            {/* LeetCode-style Test Cases and Output Panel */}
            <Panel defaultSize={30} minSize={20}>
              <div ref={testCasePanelRef} className="h-full flex flex-col bg-white dark:bg-gray-800">
                {/* Custom Input Toggle */}
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 flex-shrink-0">
                  <label className="flex items-center text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCustomInput}
                      onChange={(e) => {
                        setUseCustomInput(e.target.checked);
                        if (!e.target.checked) {
                          setSelectedTestCase(0);
                        }
                      }}
                      className="mr-2"
                    />
                    Custom Input
                  </label>
                  
                  {useCustomInput && (
                    <input
                      type="text"
                      className="mt-2 w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter custom input..."
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                    />
                  )}
                </div>

                {/* Updated Test Results Display with Proper Error Types */}
                <div className="flex-1 overflow-y-auto">
                  {useCustomInput ? (
                    <div className="p-4">
                      <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                        <div className="p-3 border-b border-gray-200 dark:border-gray-600">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Output</span>
                            {(customOutput || testResults?.results?.[0]?.error) && (
                              <span className={`px-2 py-1 text-xs rounded ${
                                testResults?.results?.[0]?.error
                                  ? testResults.results[0].errorType === 'Compilation Error'
                                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                    : testResults.results[0].errorType === 'Runtime Error'
                                    ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                  : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              }`}>
                                {testResults?.results?.[0]?.error ? 
                                  testResults.results[0].errorType || 'Error' : 
                                  'Success'
                                }
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="p-3">
                          {testResults?.results?.[0]?.error ? (
                            <div className="space-y-2">
                              <div className={`text-sm font-medium ${
                                testResults.results[0].errorType === 'Compilation Error' ? 'text-red-700 dark:text-red-300' :
                                testResults.results[0].errorType === 'Runtime Error' ? 'text-orange-700 dark:text-orange-300' :
                                'text-red-700 dark:text-red-300'
                              }`}>
                                {testResults.results[0].errorType}:
                              </div>
                              <pre className={`text-sm font-mono whitespace-pre-wrap overflow-auto max-h-40 p-2 rounded ${
                                testResults.results[0].errorType === 'Compilation Error' 
                                  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                                  : testResults.results[0].errorType === 'Runtime Error'
                                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                              }`}>
                                {testResults.results[0].error}
                              </pre>
                            </div>
                          ) : (
                            <pre className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap overflow-auto max-h-40">
                              {customOutput || 'Click "Run" to see the output here'}
                            </pre>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4">
                      {testResults && showTestResults ? (
                        <div className="space-y-4">
                          {testResults.hasCompilationError ? (
                            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 p-4">
                              <div className="flex items-center space-x-2 mb-3">
                                <span className="text-red-600 dark:text-red-400 text-lg">🚫</span>
                                <span className="font-medium text-red-800 dark:text-red-200">Compilation Error</span>
                              </div>
                              <div className="bg-red-100 dark:bg-red-900/30 rounded p-3">
                                <pre className="text-sm text-red-700 dark:text-red-300 font-mono whitespace-pre-wrap overflow-auto max-h-40">
                                  {testResults.results[0].error}
                                </pre>
                              </div>
                              <div className="mt-3 text-sm text-red-600 dark:text-red-400">
                                Please fix the compilation errors and try again.
                              </div>
                            </div>
                          ) : testResults.hasRuntimeError ? (
                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800 p-4">
                              <div className="flex items-center space-x-2 mb-3">
                                <span className="text-orange-600 dark:text-orange-400 text-lg">⚠️</span>
                                <span className="font-medium text-orange-800 dark:text-orange-200">Runtime Error</span>
                              </div>
                              <div className="bg-orange-100 dark:bg-orange-900/30 rounded p-3">
                                <pre className="text-sm text-orange-700 dark:text-orange-300 font-mono whitespace-pre-wrap overflow-auto max-h-40">
                                  {testResults.results.find(r => r.errorType === 'Runtime Error')?.error}
                                </pre>
                              </div>
                              <div className="mt-3 text-sm text-orange-600 dark:text-orange-400">
                                Your program crashed during execution. Check for array bounds, null pointers, or missing return statements.
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between">
                                <span className={`font-medium text-sm ${
                                  testResults.passed === testResults.total 
                                    ? 'text-green-600 dark:text-green-400' 
                                    : 'text-red-600 dark:text-red-400'
                                }`}>
                                  {testResults.passed} / {testResults.total} testcases passed
                                </span>
                                <button
                                  onClick={() => setShowTestResults(false)}
                                  className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline"
                                >
                                  See all test cases
                                </button>
                              </div>
                              
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {testResults.results.map((result, index) => (
                                  <div key={index} className={`border rounded-lg p-3 ${
                                    result.passed 
                                      ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' 
                                      : result.errorType === 'Runtime Error'
                                      ? 'border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20'
                                      : result.errorType === 'Compilation Error'
                                      ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                                      : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                                  }`}>
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="font-medium text-gray-900 dark:text-white">
                                        Test case {result.testCase}
                                      </span>
                                      <span className={`text-xs px-2 py-1 rounded font-medium flex items-center space-x-1 ${
                                        result.passed 
                                          ? 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200'
                                          : result.errorType === 'Runtime Error'
                                          ? 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-200'
                                          : result.errorType === 'Compilation Error'
                                          ? 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200'
                                          : 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200'
                                      }`}>
                                        {result.passed ? (
                                          <>
                                            <span>✅</span>
                                            <span>Passed</span>
                                          </>
                                        ) : result.errorType === 'Compilation Error' ? (
                                          <>
                                            <span>🚫</span>
                                            <span>Compile Error</span>
                                          </>
                                        ) : result.errorType === 'Runtime Error' ? (
                                          <>
                                            <span>⚠️</span>
                                            <span>Runtime Error</span>
                                          </>
                                        ) : (
                                          <>
                                            <span>❌</span>
                                            <span>Failed</span>
                                          </>
                                        )}
                                      </span>
                                    </div>
                                    
                                    <div className="space-y-2 text-sm">
                                      <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Input: </span>
                                        <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">
                                          {result.input}
                                        </code>
                                      </div>
                                      <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Expected: </span>
                                        <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs">
                                          {result.expectedOutput}
                                        </code>
                                      </div>
                                      {!result.error && (
                                        <div>
                                          <span className="font-medium text-gray-700 dark:text-gray-300">Output: </span>
                                          <code className={`px-2 py-1 rounded text-xs ${
                                            result.passed
                                              ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200'
                                              : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                                          }`}>
                                            {result.actualOutput || 'No output'}
                                          </code>
                                        </div>
                                      )}
                                      {result.error && (
                                        <div>
                                          <span className={`font-medium ${
                                            result.errorType === 'Compilation Error' ? 'text-red-700 dark:text-red-300' :
                                            result.errorType === 'Runtime Error' ? 'text-orange-700 dark:text-orange-300' :
                                            'text-red-700 dark:text-red-300'
                                          }`}>
                                            {result.errorType}: 
                                          </span>
                                          <pre className={`text-xs mt-1 p-2 rounded font-mono overflow-auto max-h-20 ${
                                            result.errorType === 'Compilation Error' 
                                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                              : result.errorType === 'Runtime Error'
                                              ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                          }`}>
                                            {result.error}
                                          </pre>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        visibleTestCases.length > 0 ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Example test cases ({visibleTestCases.length}):
                              </div>
                              {testResults && (
                                <button
                                  onClick={() => setShowTestResults(true)}
                                  className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline"
                                >
                                  View results
                                </button>
                              )}
                            </div>
                            
                            <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-600">
                              {visibleTestCases.map((_, index) => {
                                const result = testResults?.results?.find(r => r.testCaseIndex === index);
                                return (
                                  <button
                                    key={index}
                                    onClick={() => setSelectedTestCase(index)}
                                    className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors flex items-center space-x-1 ${
                                      selectedTestCase === index
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                                  >
                                    <span>Case {index + 1}</span>
                                    {result && (
                                      <span className={`text-xs ${
                                        result.passed ? 'text-green-600' : 
                                        result.errorType === 'Runtime Error' ? 'text-orange-600' :
                                        'text-red-600'
                                      }`}>
                                        {result.passed ? '✓' : 
                                         result.errorType === 'Runtime Error' ? '⚠' : '✗'}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {visibleTestCases[selectedTestCase] && (
                              <div className="bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                <div className="p-3 space-y-3">
                                  <div>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">Input:</div>
                                    <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-sm font-mono overflow-auto max-h-20">
                                      {visibleTestCases[selectedTestCase].input}
                                    </pre>
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">Expected Output:</div>
                                    <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-sm font-mono overflow-auto max-h-20">
                                      {visibleTestCases[selectedTestCase].expectedOutput}
                                    </pre>
                                  </div>
                                  
                                  {(() => {
                                    const result = testResults?.results?.find(r => r.testCaseIndex === selectedTestCase);
                                    if (result) {
                                      return (
                                        <div>
                                          <div className="flex items-center justify-between mb-1">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">Your Output:</div>
                                            <span className={`px-2 py-1 text-xs rounded font-medium ${
                                              result.passed 
                                                ? 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-200' 
                                                : result.errorType === 'Runtime Error'
                                                ? 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-200'
                                                : 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-200'
                                            }`}>
                                              {result.passed ? 'Passed' : result.errorType || 'Failed'}
                                            </span>
                                          </div>
                                          {!result.error && (
                                            <pre className={`p-2 rounded text-sm font-mono overflow-auto max-h-20 ${
                                              result.passed
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                                                : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                            }`}>
                                              {result.actualOutput || 'No output'}
                                            </pre>
                                          )}
                                          {result.error && (
                                            <pre className={`text-sm p-2 rounded font-mono overflow-auto max-h-20 ${
                                              result.errorType === 'Runtime Error' 
                                                ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300'
                                                : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                                            }`}>
                                              {result.error}
                                            </pre>
                                          )}
                                        </div>
                                      );
                                    }
                                    return null;
                                  })()}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <div className="text-4xl mb-2">📋</div>
                            <div className="font-medium mb-1">No test cases available</div>
                            <div className="text-sm">Click "Run" to test your code</div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>

      {/* Enhanced Floating Notes */}
      <ResizableFloatingNotes
        problemId={problemId}
        isVisible={showNotes}
        onToggle={() => setShowNotes(false)}
        testCasePanelHeight={testCasePanelHeight}
      />

      {/* Modals */}
      <ShortcutHelper
        isVisible={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />

      <EditorSettingsModal
        isVisible={showEditorSettings}
        onClose={() => setShowEditorSettings(false)}
        settings={editorSettings}
        onSettingsChange={handleEditorSettingsChange}
      />

      <CelebrationAnimation
        isVisible={showCelebration}
        onComplete={() => setShowCelebration(false)}
      />

      {showSubmissionModal && selectedSubmission && (
        <SubmissionDetailModal
          submission={selectedSubmission}
          onClose={handleCloseSubmissionModal}
        />
      )}

      {/* Floating Action Buttons for Admin */}
      {user && ['Admin', 'Developer'].includes(user.role) && (
        <div className="fixed bottom-8 right-8 flex flex-col space-y-3">
          <a
            href={`/admin/problems/${problem?._id}/edit`}
            className="flex items-center justify-center w-14 h-14 bg-violet-600 hover:bg-violet-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group"
            title="Edit Problem"
          >
            <FaEdit className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </a>
        </div>
      )}

      {/* Custom CSS */}
      <style jsx>{`
        .loading-spinner {
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .input-field {
          @apply px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-300;
        }

        .line-clamp-3 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
        }
      `}</style>
    </div>
  );
};

export default ProblemPage;
