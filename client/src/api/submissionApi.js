const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class SubmissionAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/submissions`;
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
      console.error('Submission API Error:', error);
      throw error;
    }
  }

  // Get user's submissions
  async getUserSubmissions(params = {}) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/my-submissions?${queryString}` : '/my-submissions';
    
    return this.makeRequest(endpoint, {
      method: 'GET'
    });
  }

  // Get single submission
  async getSubmission(id) {
    return this.makeRequest(`/${id}`, {
      method: 'GET'
    });
  }

  // Get submission statistics
  async getSubmissionStats() {
    return this.makeRequest('/stats', {
      method: 'GET'
    });
  }

  // Delete submission
  async deleteSubmission(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }

  // Get all submissions (Admin/Developer/Mentee only)
  async getAllSubmissions(params = {}) {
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
}

export default new SubmissionAPI();
