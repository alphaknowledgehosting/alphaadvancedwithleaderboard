const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class XPAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/xp`;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      
      return data;
    } catch (error) {
      console.error('XP API Error:', error);
      throw error;
    }
  }

  // Get user's XP history with populated problem details
  async getXPHistory(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/history?${queryString}` : '/history';
    
    return this.makeRequest(endpoint, {
      method: 'GET'
    });
  }

  async getLeaderboard(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/leaderboard?${queryString}` : '/leaderboard';
    
    return this.makeRequest(endpoint, {
      method: 'GET'
    });
  }

  async getXPStats() {
    return this.makeRequest('/stats', {
      method: 'GET'
    });
  }

  async getXPAnalytics(period = '30d') {
    return this.makeRequest(`/analytics?period=${period}`, {
      method: 'GET'
    });
  }

  async getGlobalXPStats() {
    return this.makeRequest('/global-stats', {
      method: 'GET'
    });
  }

  // Debug endpoint for streak troubleshooting
  async debugStreak() {
    return this.makeRequest('/debug-streak-detailed', {
      method: 'GET'
    });
  }
}

export default new XPAPI();
