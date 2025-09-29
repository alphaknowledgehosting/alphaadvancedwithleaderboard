const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class AnnouncementAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/announcements`;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    console.log('AnnouncementAPI: Making request to', endpoint, 'with token:', !!token);
    
    // Check if token exists and is valid format
    if (!token || token === 'undefined' || token === 'null') {
      console.warn('AnnouncementAPI: No valid token found');
      
      // For optional features like unread count, return graceful failure
      if (endpoint === '/unread-count') {
        console.warn('AnnouncementAPI: Returning default unread count due to no token');
        return { success: true, data: { unreadCount: 0 } };
      }
      throw new Error('Authentication required');
    }
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      
      console.log('AnnouncementAPI: Response status:', response.status);
      
      // Handle 401 Unauthorized
      if (response.status === 401) {
        console.warn('AnnouncementAPI: 401 Unauthorized - token invalid');
        
        // For unread count, don't trigger logout - just return default
        if (endpoint === '/unread-count') {
          console.warn('AnnouncementAPI: Returning default unread count for 401');
          return { success: true, data: { unreadCount: 0 } };
        }
        
        // Only clear auth and trigger events for critical endpoints
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Dispatch custom event for logout
        window.dispatchEvent(new CustomEvent('auth:expired', {
          detail: { reason: 'api_401', endpoint }
        }));
        
        throw new Error('Authentication expired. Please log in again.');
      }

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `API request failed with status ${response.status}`);
      }
      
      console.log('AnnouncementAPI: Success:', data);
      return data;
    } catch (error) {
      console.error('AnnouncementAPI Error:', error);
      
      // For unread count and network errors, fail gracefully
      if (endpoint === '/unread-count') {
        console.warn('AnnouncementAPI: Graceful failure for unread count:', error.message);
        return { success: true, data: { unreadCount: 0 } };
      }
      
      // For network errors, provide more context
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error - please check your connection');
      }
      
      throw error;
    }
  }

  // Get announcements for current user
  async getAnnouncements(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/?${queryString}` : '/';
    
    return this.makeRequest(endpoint, {
      method: 'GET'
    });
  }

  // Get single announcement
  async getAnnouncement(id) {
    return this.makeRequest(`/${id}`, {
      method: 'GET'
    });
  }

  // Get unread count (non-critical, should fail gracefully)
  async getUnreadCount() {
    try {
      console.log('AnnouncementAPI: Attempting to get unread count');
      const result = await this.makeRequest('/unread-count', {
        method: 'GET'
      });
      console.log('AnnouncementAPI: Unread count result:', result);
      return result;
    } catch (error) {
      // Return default for non-critical feature
      console.warn('AnnouncementAPI: Could not fetch unread count:', error.message);
      return { success: true, data: { unreadCount: 0 } };
    }
  }

  // Mark announcement as read
  async markAsRead(id) {
    return this.makeRequest(`/${id}/read`, {
      method: 'POST'
    });
  }

  // Admin Methods
  
  // Create announcement (Admin only)
  async createAnnouncement(announcementData) {
    return this.makeRequest('/', {
      method: 'POST',
      body: JSON.stringify(announcementData)
    });
  }

  // Update announcement (Admin only)
  async updateAnnouncement(id, updates) {
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Delete announcement (Admin only)
  async deleteAnnouncement(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }

  // Get all announcements (Admin only)
  async getAllAnnouncements(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/admin/all?${queryString}` : '/admin/all';
    
    return this.makeRequest(endpoint, {
      method: 'GET'
    });
  }
}

export default new AnnouncementAPI();
