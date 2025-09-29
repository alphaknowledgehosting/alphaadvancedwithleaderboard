import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Token validation utility with more lenient checking
const isTokenValid = (token) => {
  if (!token || token === 'undefined' || token === 'null') return false;
  
  try {
    // Basic JWT structure check
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Decode payload to check expiration
    const payload = JSON.parse(atob(parts[1]));
    const currentTime = Date.now() / 1000;
    
    // Reduce buffer to 10 seconds to prevent premature expiration
    const isValid = payload.exp && payload.exp > (currentTime + 10);
    
    console.log('Token validation:', {
      hasExpiry: !!payload.exp,
      expiryTime: payload.exp ? new Date(payload.exp * 1000).toISOString() : 'none',
      currentTime: new Date(currentTime * 1000).toISOString(),
      timeUntilExpiry: payload.exp ? (payload.exp - currentTime) : 0,
      isValid: isValid
    });
    
    return isValid;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false); // Add login state

  // Handle auth expiration events from API calls - but not during login
  useEffect(() => {
    const handleAuthExpired = (event) => {
      // Ignore auth expired events during login process
      if (isLoggingIn) {
        console.log('Ignoring auth expired event during login process');
        return;
      }

      console.log('Auth expired event received:', event.detail);
      const currentPath = window.location.pathname;
      
      // Only handle if we have a user (prevent duplicate logouts)
      if (user && token) {
        console.log('Logging out due to expired token...');
        performLogout();
        
        // Only redirect if not already on login/public page
        const publicPaths = ['/', '/login', '/register', '/forgot-password', '/verify-otp'];
        
        if (!publicPaths.includes(currentPath)) {
          // Small delay to allow logout to complete
          setTimeout(() => {
            window.location.href = `/login?from=${encodeURIComponent(currentPath)}`;
          }, 100);
        }
      }
    };

    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, [user, token, isLoggingIn]);

  // Initialize auth state with token validation
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        
        console.log('Initializing auth:', {
          hasToken: !!savedToken,
          hasUser: !!savedUser,
          tokenValid: savedToken ? isTokenValid(savedToken) : false
        });
        
        if (savedToken && savedUser && isTokenValid(savedToken)) {
          const userData = JSON.parse(savedUser);
          setToken(savedToken);
          setUser(userData);
          console.log('Auth initialized with valid token for user:', userData.email);
        } else {
          // Clear invalid/expired tokens
          if (savedToken || savedUser) {
            console.log('Clearing invalid/expired auth data');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
          setToken(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (userData, authToken) => {
    setIsLoggingIn(true); // Set logging in state
    
    try {
      console.log('Login attempt:', {
        userData: userData.email,
        tokenValid: isTokenValid(authToken)
      });

      if (!authToken || !isTokenValid(authToken)) {
        throw new Error('Invalid token provided');
      }

      // Set state in order
      setToken(authToken);
      setUser(userData);
      localStorage.setItem('token', authToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      console.log('User logged in successfully:', userData.email);
      
      // Wait a bit to ensure state is fully updated
      await new Promise(resolve => setTimeout(resolve, 200));
      
    } catch (error) {
      console.error('Login error:', error);
      setIsLoggingIn(false);
      throw error;
    } finally {
      // Clear login state after delay
      setTimeout(() => {
        setIsLoggingIn(false);
      }, 1000);
    }
  };

  const performLogout = () => {
    console.log('Performing logout...');
    setUser(null);
    setToken(null);
    setIsLoggingIn(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear any other app-specific data
    localStorage.removeItem('preferences');
    localStorage.removeItem('settings');
  };

  const logout = () => {
    performLogout();
  };

  const updateUser = (updatedUser) => {
    try {
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  // Role checking methods (case insensitive to handle backend inconsistencies)
  const isAdmin = () => user?.role?.toLowerCase() === 'admin';
  const isDeveloper = () => user?.role?.toLowerCase() === 'developer';
  const isMentee = () => user?.role?.toLowerCase() === 'mentee';
  const isStudent = () => user?.role?.toLowerCase() === 'student';

  const hasRole = (roles) => {
    if (!user?.role) return false;
    const userRole = user.role.toLowerCase();
    
    if (Array.isArray(roles)) {
      return roles.some(role => role.toLowerCase() === userRole);
    }
    
    return userRole === roles.toLowerCase();
  };

  const value = {
    user,
    token,
    loading,
    isLoggingIn, // Expose login state
    login,
    logout,
    updateUser,
    isAuthenticated: !!user && !!token && isTokenValid(token) && !isLoggingIn,
    isAdmin,
    isDeveloper,
    isMentee,
    isStudent,
    hasRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
