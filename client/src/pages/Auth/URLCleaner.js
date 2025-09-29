// Create a new file: src/components/auth/URLCleaner.js
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const URLCleaner = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const currentUrl = window.location.href;
    console.log('🔍 Current URL:', currentUrl);
    
    // Check for malformed URLs with [object Object]
    if (currentUrl.includes('[object') || currentUrl.includes('%20Object')) {
      console.warn('🧹 Cleaning malformed URL:', currentUrl);
      
      // Extract search params manually
      const urlParts = currentUrl.split('?');
      if (urlParts.length > 1) {
        const params = new URLSearchParams(urlParts[1].replace(/\[object[^\]]*\]/gi, ''));
        const token = params.get('token');
        const refreshToken = params.get('refreshToken');
        
        if (token && refreshToken) {
          // Reconstruct clean URL
          const cleanUrl = `/auth/google/success?token=${encodeURIComponent(token)}&refreshToken=${encodeURIComponent(refreshToken)}`;
          console.log('🔄 Redirecting to clean URL:', cleanUrl);
          navigate(cleanUrl, { replace: true });
          return;
        }
      }
      
      // If we can't extract tokens, redirect to login
      console.error('❌ Could not extract tokens from malformed URL');
      navigate('/login?error=url_malformed', { replace: true });
    }
  }, [location, navigate]);

  return children;
};

export default URLCleaner;
