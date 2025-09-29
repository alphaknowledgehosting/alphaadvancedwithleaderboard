const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class NoteAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/notes`;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    console.log('🌐 API Request:', {
      url,
      method: options.method || 'GET',
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 20) + '...' : 'none'
    });
    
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
      
      console.log('📡 API Response:', {
        status: response.status,
        ok: response.ok,
        data
      });
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return data;
    } catch (error) {
      console.error('❌ Note API Error:', {
        url,
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  // Get all user notes with filtering
  async getUserNotes(params = {}) {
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

  // Get note for specific problem
  async getNoteByProblem(problemId) {
    console.log('🔍 Getting note for problem:', problemId);
    return this.makeRequest(`/problem/${problemId}`, {
      method: 'GET'
    });
  }

  // Create or update note for a problem
  async createOrUpdateNote(problemId, noteData) {
    console.log('💾 Saving note for problem:', problemId, noteData);
    return this.makeRequest(`/problem/${problemId}`, {
      method: 'POST',
      body: JSON.stringify(noteData)
    });
  }

  // Delete note
  async deleteNote(noteId) {
    return this.makeRequest(`/${noteId}`, {
      method: 'DELETE'
    });
  }

  // Get notes statistics
  async getNotesStats() {
    return this.makeRequest('/stats', {
      method: 'GET'
    });
  }
}

export default new NoteAPI();
