const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class EditorialAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/editorials`;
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
      console.error('Editorial API Error:', error);
      throw error;
    }
  }

  // Get editorials for a problem
  async getEditorialsByProblem(problemId) {
    return this.makeRequest(`/problem/${problemId}`, {
      method: 'GET'
    });
  }

  // Get single editorial
  async getEditorial(id) {
    return this.makeRequest(`/${id}`, {
      method: 'GET'
    });
  }

  // Create editorial (Admin/Developer only)
  async createEditorial(problemId, editorialData) {
    return this.makeRequest(`/problem/${problemId}`, {
      method: 'POST',
      body: JSON.stringify(editorialData)
    });
  }

  // Update editorial
  async updateEditorial(id, updates) {
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Delete editorial
  async deleteEditorial(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }

  // Toggle like on editorial
  async toggleLike(id) {
    return this.makeRequest(`/${id}/like`, {
      method: 'POST'
    });
  }
}

export default new EditorialAPI();
