const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class SubSectionAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/subsections`;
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
      console.error('SubSection API Error:', error);
      throw error;
    }
  }

  // Create new subsection
  async createSubSection(sectionId, subSectionData) {
    return this.makeRequest(`/section/${sectionId}`, {
      method: 'POST',
      body: JSON.stringify(subSectionData)
    });
  }

  // Get subsections by section
  async getSubSectionsBySection(sectionId) {
    return this.makeRequest(`/section/${sectionId}`, {
      method: 'GET'
    });
  }

  // Update subsection
  async updateSubSection(id, updates) {
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Delete subsection
  async deleteSubSection(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }
}

export default new SubSectionAPI();
