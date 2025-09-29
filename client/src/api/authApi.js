const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

class AuthAPI {
  constructor() {
    this.baseURL = `${API_BASE_URL}/auth`;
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
      console.error('API Error:', error);
      throw error;
    }
  }

  // Register new user (Student only)
  async register(userData) {
    return this.makeRequest('/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  // Verify OTP and activate account
  async verifyOTP(email, otp) {
    return this.makeRequest('/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp })
    });
  }

  // Login user
  async login(email, password) {
    return this.makeRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  // Forgot password - send OTP
  async forgotPassword(email) {
    return this.makeRequest('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }

  // Reset password with OTP
  async resetPassword(email, otp, newPassword) {
    return this.makeRequest('/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword })
    });
  }

  // Get current user profile
  async getProfile(token = null) {
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    return this.makeRequest('/me', {
      method: 'GET',
      headers
    });
  }

  // Logout user
  async logout() {
    return this.makeRequest('/logout', {
      method: 'POST'
    });
  }

  // Resend OTP
  async resendOTP(email) {
    return this.makeRequest('/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }

  // UPDATED: Google OAuth redirect methods
  getGoogleOAuthURL() {
    const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    return `${baseURL}/api/auth/google`;
  }

  // Handle Google OAuth success callback
  async handleGoogleCallback(token, refreshToken) {
    try {
      // Store tokens temporarily
      localStorage.setItem('temp_token', token);
      localStorage.setItem('temp_refresh_token', refreshToken);
      
      // Get user profile with the token
      const response = await this.getProfile(token);
      
      if (response.success) {
        // Move tokens to permanent storage
        localStorage.setItem('token', token);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.removeItem('temp_token');
        localStorage.removeItem('temp_refresh_token');
        
        return {
          success: true,
          user: response.data.user,
          accessToken: token,
          refreshToken: refreshToken
        };
      }
      
      throw new Error('Failed to get user profile');
    } catch (error) {
      // Clean up temporary tokens on error
      localStorage.removeItem('temp_token');
      localStorage.removeItem('temp_refresh_token');
      throw error;
    }
  }
}

export default new AuthAPI();
