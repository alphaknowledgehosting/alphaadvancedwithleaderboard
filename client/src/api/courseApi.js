const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class CourseAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/courses`;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    let token = localStorage.getItem('token');

    // Defensive: trim and check token
    if (token && typeof token === 'string') {
      token = token.trim();
    } else {
      token = null;
    }

    // Always use Authorization header (not cookie!)
    const baseHeaders = {};
    if (token) baseHeaders['Authorization'] = `Bearer ${token}`;

    // Merge user-supplied headers
    let headers = { ...baseHeaders, ...(options.headers || {}) };

    // For FormData: let browser set content-type (removes boundary bugs)
    const isFormData = options.body instanceof FormData;
    if (isFormData) {
      delete headers['Content-Type'];
      delete headers['content-type'];
    }

    const config = { ...options, headers };

    try {
      const response = await fetch(url, config);
      let data = {};
      try {
        // Try to parse JSON body; handle cases like 204 No Content
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('Course API Error:', error);
      throw error;
    }
  }

  // Get all courses with pagination and filtering
  async getCourses(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });
    const queryString = searchParams.toString();
    const endpoint = queryString ? `/?${queryString}` : '/';
    return this.makeRequest(endpoint, { method: 'GET' });
  }

  async getCourse(id) {
    return this.makeRequest(`/${id}`, { method: 'GET' });
  }

  async createCourse(courseData) {
    return this.makeRequest('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(courseData)
    });
  }

  async updateCourse(id, updates) {
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
  }

  async deleteCourse(id) {
    return this.makeRequest(`/${id}`, { method: 'DELETE' });
  }

  async uploadCoverImage(id, file) {
    const formData = new FormData();
    formData.append('coverImage', file);
    return this.makeRequest(`/${id}/cover-image`, {
      method: 'POST',
      body: formData
    });
  }

  async enrollStudent(id, studentId) {
    return this.makeRequest(`/${id}/enroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId })
    });
  }

  async getCourseStats(id) {
    return this.makeRequest(`/${id}/stats`, { method: 'GET' });
  }
}

export default new CourseAPI();
