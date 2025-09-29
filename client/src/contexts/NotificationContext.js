import React, { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (message, type = 'info', duration = 5000, title = null) => {
    const id = Date.now() + Math.random();
    const notification = { 
      id, 
      message, 
      type, 
      duration,
      title,
      persistent: duration === 0,
      createdAt: Date.now()
    };
    
    setNotifications(prev => [...prev, notification]);

    // Don't auto-remove if duration is 0 (persistent notification)
    if (duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, duration);
    }

    return id;
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // Enhanced notification methods with title support
  const showSuccess = (message, duration = 5000, title = null) => 
    addNotification(message, 'success', duration, title);
  
  const showError = (message, duration = 5000, title = null) => 
    addNotification(message, 'error', duration, title);
  
  const showWarning = (message, duration = 5000, title = null) => 
    addNotification(message, 'warning', duration, title);
  
  const showInfo = (message, duration = 5000, title = null) => 
    addNotification(message, 'info', duration, title);

  const value = {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {/* REMOVED: NotificationContainer component to prevent duplicates */}
    </NotificationContext.Provider>
  );
};

// REMOVED: NotificationContainer component since we're using the one in App.js
