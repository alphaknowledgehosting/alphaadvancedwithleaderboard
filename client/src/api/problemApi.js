// api/problemApi.js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class ProblemAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/problems`;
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
      console.error('Problem API Error:', error);
      throw error;
    }
  }

  // UPDATED: No need to combine code on frontend - backend handles it
  // We only send the starter code (what user edited)
  
  // Get problems
  async getProblems(params = {}) {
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

  // Get single problem (returns LeetCode-style templates)
  async getProblem(id) {
    console.log('🔍 Fetching problem with LeetCode-style templates:', id);
    return this.makeRequest(`/${id}`, {
      method: 'GET'
    });
  }

  // Create new problem
  async createProblem(problemData) {
    console.log('🆕 Creating problem with LeetCode-style templates');
    console.log('📊 Templates count:', problemData.codeTemplates?.length || 0);
    
    return this.makeRequest('/', {
      method: 'POST',
      body: JSON.stringify(problemData)
    });
  }

  // Update problem
  async updateProblem(id, updates) {
    console.log('🔄 Updating problem with LeetCode-style templates');
    return this.makeRequest(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Delete problem
  async deleteProblem(id) {
    return this.makeRequest(`/${id}`, {
      method: 'DELETE'
    });
  }

  // UPDATED: Submit only starter code - backend combines with driver code
  async submitSolution(id, starterCode, language) {
    try {
      console.log('🚀 LeetCode Style Submission');
      console.log('📝 Submitting only starter code for', language);
      console.log('📊 Starter code length:', starterCode.length);
      console.log('🔗 Backend will combine with driver code');
      
      return this.makeRequest(`/${id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ 
          code: starterCode,  // Only send starter code
          language 
        })
      });
    } catch (error) {
      console.error('Submit solution error:', error);
      throw error;
    }
  }

  // Get hint
  async getHint(id, hintIndex) {
    return this.makeRequest(`/${id}/hint`, {
      method: 'POST',
      body: JSON.stringify({ hintIndex })
    });
  }

  // Get user submissions
  async getSubmissions(id) {
    return this.makeRequest(`/${id}/submissions`, {
      method: 'GET'
    });
  }

  // UPDATED: Execute only starter code with optional problem context
  async executeCode(starterCode, language, input = '', problemId = null) {
    try {
      console.log('🔧 LeetCode Style Code Execution');
      console.log('📝 Executing starter code for', language);
      console.log('🆔 Problem ID for context:', problemId);
      
      // If problemId is provided, backend will combine with driver code
      const requestBody = { 
        code: starterCode,  // Only send starter code
        language, 
        input
      };
      
      if (problemId) {
        requestBody.problemId = problemId; // Backend uses this to find driver code
      }
      
      return this.makeRequest('/execute', {
        method: 'POST',
        body: JSON.stringify(requestBody)
      });
    } catch (error) {
      console.error('Execute code error:', error);
      throw error;
    }
  }

  // Get user submissions by problem IDs
  async getUserSubmissionsByProblems(problemIds) {
    return this.makeRequest('/submissions/by-problems', {
      method: 'POST',
      body: JSON.stringify({ problemIds })
    });
  }
}

export default new ProblemAPI();
