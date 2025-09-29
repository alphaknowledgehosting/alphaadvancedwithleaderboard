const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class UserAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/user`;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');

    // Build headers: Always include Authorization if token is set
    let headers = {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options.headers || {}),
    };

    // For FormData, do NOT set Content-Type (browser manages the boundary)
    const isFormData = options.body && typeof options.body === 'object' && options.body instanceof FormData;
    if (!isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('User API Error:', error);
      throw error;
    }
  }

  // Update user profile
  async updateProfile(profileData) {
    return this.makeRequest('/profile', {
      method: 'PATCH',
      body: JSON.stringify(profileData)
    });
  }

  // Upload avatar
  async uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.makeRequest('/avatar', {
      method: 'POST',
      body: formData
      // headers are auto-managed to include Authorization by makeRequest
    });
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    return this.makeRequest('/change-password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  // Delete account
  async deleteAccount(password) {
    return this.makeRequest('/delete', {
      method: 'DELETE',
      body: JSON.stringify({ password })
    });
  }

  // Get user statistics
  async getStats() {
    return this.makeRequest('/stats', {
      method: 'GET'
    });
  }

  // Get user's batches
  async getBatches() {
    return this.makeRequest('/batches', {
      method: 'GET'
    });
  }

  // Join batch via token
  async joinBatch(token) {
    return this.makeRequest(`/batch/join/${token}`, {
      method: 'POST'
    });
  }

  // Update preferences
  async updatePreferences(preferences) {
    return this.makeRequest('/preferences', {
      method: 'PATCH',
      body: JSON.stringify(preferences)
    });
  }
}

export default new UserAPI();
