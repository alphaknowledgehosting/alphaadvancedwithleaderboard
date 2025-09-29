const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class MenteeAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/mentee`;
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
      console.error('Mentee API Error:', error);
      throw error;
    }
  }

  // Batch Management
  async getBatches() {
    return this.makeRequest('/batches', {
      method: 'GET'
    });
  }

  async getBatch(id) {
    return this.makeRequest(`/batches/${id}`, {
      method: 'GET'
    });
  }

  async createBatch(batchData) {
    return this.makeRequest('/batches', {
      method: 'POST',
      body: JSON.stringify(batchData)
    });
  }

  async updateBatch(id, updates) {
    return this.makeRequest(`/batches/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  async deleteBatch(id) {
    return this.makeRequest(`/batches/${id}`, {
      method: 'DELETE'
    });
  }

  // Student Management
  async getBatchStudents(id) {
    return this.makeRequest(`/batches/${id}/students`, {
      method: 'GET'
    });
  }

  async removeStudent(batchId, studentId) {
    return this.makeRequest(`/batches/${batchId}/students/${studentId}`, {
      method: 'DELETE'
    });
  }

  // Progress Tracking
  async getBatchProgress(id) {
    return this.makeRequest(`/batches/${id}/progress`, {
      method: 'GET'
    });
  }

  // Join Link Management
  async getJoinLink(id) {
    return this.makeRequest(`/batches/${id}/join-link`, {
      method: 'GET'
    });
  }

  async refreshJoinLink(id) {
    return this.makeRequest(`/batches/${id}/refresh-link`, {
      method: 'POST'
    });
  }

  // Invitations
  async sendInvitations(id, emails) {
    return this.makeRequest(`/batches/${id}/invite`, {
      method: 'POST',
      body: JSON.stringify({ emails })
    });
  }
}

export default new MenteeAPI();
