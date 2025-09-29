const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class BatchAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/batch`;
  }

  async makeRequest(endpoint, options = {}, isAbsolute = false) {
    // If absolute, use API_BASE_URL as base, else this.baseURL
    const base = isAbsolute ? API_BASE_URL : this.baseURL;
    const url = `${base}${endpoint}`;
    const token = localStorage.getItem('token');
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(options.headers || {}),
      },
      ...options,
    };
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      return data;
    } catch (error) {
      console.error('Batch API Error:', error);
      throw error;
    }
  }

  // Get batch info by join token (for preview before joining)
  async getBatchInfo(joinToken) {
    return this.makeRequest(`/info/${joinToken}`, { method: 'GET' });
  }

  // Join batch using join token (call global /user/batch/join/:token endpoint)
  async joinBatch(joinToken) {
    return this.makeRequest(`/user/batch/join/${joinToken}`, { method: 'POST' }, true); // true = absolute
  }

  // Leave batch
  async leaveBatch(batchId) {
    return this.makeRequest(`/leave/${batchId}`, { method: 'POST' });
  }
}

export default new BatchAPI();
