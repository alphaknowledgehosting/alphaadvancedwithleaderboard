const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class SectionAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/sections`;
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
      console.error('Section API Error:', error);
      throw error;
    }
  }

  // Create new section
  async createSection(courseId, sectionData) {
    return this.makeRequest(`/course/${courseId}`, {
      method: 'POST',
      body: JSON.stringify(sectionData)
    });
  }

  // Get sections by course
  async getSectionsByCourse(courseId) {
    return this.makeRequest(`/course/${courseId}`, {
      method: 'GET'
    });
  }

  // Get single section
  async getSection(id) {
    return this.makeRequest(`/${id}`, {
      method: 'GET'
    });
  }

  // Update section
  async updateSection(id, updates) {
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Delete section
  async deleteSection(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }

  // Reorder sections
  async reorderSections(courseId, sectionIds) {
    return this.makeRequest(`/course/${courseId}/reorder`, {
      method: 'POST',
      body: JSON.stringify({ sectionIds })
    });
  }
}

export default new SectionAPI();
