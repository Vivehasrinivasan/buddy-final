/**
 * Authentication Service for BuddySign React Frontend
 * Connects to Flask backend API for JWT authentication
 */

const API_BASE_URL = 'http://localhost:5000/api/v1';
const DEFAULT_VERIFY_TTL_MINUTES = Number(import.meta.env?.VITE_AUTH_VERIFICATION_TTL_MINUTES ?? 5);
const VERIFICATION_TTL_MS = Math.max(1, DEFAULT_VERIFY_TTL_MINUTES) * 60 * 1000;

const SETTINGS_AUTH_STORAGE_KEY = 'parentAuthenticated';

class AuthService {
  constructor() {
    this.user = JSON.parse(localStorage.getItem('buddysign_user') || 'null');
    this.lastVerification = 0;
    this.verificationResult = false;
    this.verifyTtlMs = VERIFICATION_TTL_MS;
  }

  clearSession() {
    this.user = null;
    this.verificationResult = false;
    this.lastVerification = 0;
    localStorage.removeItem('buddysign_user');
    sessionStorage.removeItem(SETTINGS_AUTH_STORAGE_KEY);
  }

  /**
   * Make authenticated API request
   */
  async apiRequest(url, options = {}) {
    const { headers = {}, ...rest } = options;

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      credentials: 'include',
      ...rest,
    };

    delete config.headers.Authorization;

    try {
      const response = await fetch(`${API_BASE_URL}${url}`, config);
      const data = await response.json();

      // Handle token expiration
      if (response.status === 401 && data.error === 'token_expired') {
        this.clearSession();
        throw new Error('Session expired. Please log in again.');
      }

      if (response.status === 401 || response.status === 403) {
        this.clearSession();
      }

      return { response, data };
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  /**
   * User signup
   */
  async signup(formData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          parentName: formData.parentName,
          parentEmail: formData.parentEmail,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        this.clearSession();
        return {
          success: true,
          message: data.message,
          userId: data?.data?.user_id || null,
          email: data?.data?.email || formData?.parentEmail,
        };
      } else {
        throw new Error(data.message || 'Signup failed');
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  }

  /**
   * User login
   */
  async login(formData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          rememberMe: formData.rememberMe || false,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        this.user = data.data.user;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
        this.verificationResult = true;
        this.lastVerification = Date.now();

        return {
          success: true,
          message: data.message,
          user: this.user,
        };
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Verify current token
   */
  async verifyToken(options = {}) {
    const { force = false } = options;
    const now = Date.now();

    if (!force && this.lastVerification && now - this.lastVerification < this.verifyTtlMs) {
      return this.verificationResult;
    }

    try {
      const { response, data } = await this.apiRequest('/auth/verify-token', {
        method: 'POST',
      });

      if (response.ok && data.success) {
        this.user = data.data.user;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
        this.verificationResult = true;
      } else {
        this.clearSession();
        this.verificationResult = false;
      }
    } catch (error) {
      this.clearSession();
      this.verificationResult = false;
    } finally {
      this.lastVerification = Date.now();
    }

    return this.verificationResult;
  }

  /**
   * Get current user profile
   */
  async getProfile() {
    try {
      const { response, data } = await this.apiRequest('/profile', {
        method: 'GET',
      });

      if (response.ok && data.success) {
        this.user = data.data;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
        this.verificationResult = true;
        this.lastVerification = Date.now();
        return this.user;
      } else {
        throw new Error(data.message || 'Failed to fetch profile');
      }
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  }

  /**
   * Verify parent password for settings access
   */
  async verifySettingsPassword(password) {
    if (!password?.trim()) {
      const error = new Error('Password is required');
      error.status = 400;
      throw error;
    }

    const response = await fetch(`${API_BASE_URL}/auth/settings/verify-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ password }),
    });

    let data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    if (response.ok && data?.success) {
      sessionStorage.setItem(SETTINGS_AUTH_STORAGE_KEY, 'true');
      return data;
    }

    const message = data?.message || 'Password verification failed';
    const error = new Error(message);
    error.status = response.status;

    if ((response.status === 401 || response.status === 403) && !/password/i.test(message)) {
      // Session likely invalid, clear stored authentication data
      sessionStorage.removeItem(SETTINGS_AUTH_STORAGE_KEY);
      this.clearSession();
    }

    throw error;
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearSession();
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.user;
  }

  /**
   * Get current user
   */
  getCurrentUser() {
    return this.user;
  }

  /**
   * Check if there's a stored user (indication of previous login)
   */
  getToken() {
    // For cookie-based auth, check if we have a stored user
    // This indicates a previous successful login
    return this.user ? true : null;
  }

  /**
   * Check backend health
   */
  async checkHealth() {
    try {
      const response = await fetch('http://localhost:5000/health');
      const data = await response.json();
      return response.ok && data.success;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  /**
   * Fetch children linked to the current parent
   */
  async getChildren() {
    const { response, data } = await this.apiRequest('/auth/settings/children', {
      method: 'GET',
    });

    if (response.ok && data?.success) {
      const children = data?.data || [];
      if (this.user) {
        this.user = {
          ...this.user,
          children,
        };
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
      }
      return children;
    }

    throw new Error(data?.message || 'Unable to fetch children');
  }

  /**
   * Create a new child profile
   */
  async createChild(childPayload) {
    const { response, data } = await this.apiRequest('/auth/settings/children', {
      method: 'POST',
      body: JSON.stringify(childPayload),
    });

    if (response.ok && data?.success) {
      const profile = data?.data?.profile;
      if (profile) {
        this.user = profile;
        localStorage.setItem('buddysign_user', JSON.stringify(profile));
      }
      return data?.data;
    }

    throw new Error(data?.message || 'Failed to create child profile');
  }

  /**
   * Update an existing child profile
   */
  async updateChild(childId, updates) {
    const { response, data } = await this.apiRequest(`/auth/settings/children/${childId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (response.ok && data?.success) {
      if (data?.data) {
        this.user = data.data;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
      }
      return data?.data;
    }

    throw new Error(data?.message || 'Failed to update child profile');
  }

  /**
   * Remove a child profile
   */
  async deleteChild(childId) {
    const { response, data } = await this.apiRequest(`/auth/settings/children/${childId}`, {
      method: 'DELETE',
    });

    if (response.ok && data?.success) {
      if (data?.data) {
        this.user = data.data;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
      }
      return data?.data;
    }

    throw new Error(data?.message || 'Failed to remove child profile');
  }

  /**
   * Set active child for the parent
   */
  async setActiveChild(childId) {
    const { response, data } = await this.apiRequest(`/auth/settings/children/${childId}/activate`, {
      method: 'POST',
    });

    if (response.ok && data?.success) {
      if (data?.data) {
        this.user = data.data;
        localStorage.setItem('buddysign_user', JSON.stringify(this.user));
      }
      return data?.data;
    }

    throw new Error(data?.message || 'Failed to set active child');
  }

  /**
   * Update child progress summary and points
   */
  async updateChildProgress(childId, payload = {}) {
    const { response, data } = await this.apiRequest(`/auth/settings/children/${childId}/progress`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });

    if (response.ok && data?.success) {
      const profile = data?.data?.profile;
      if (profile) {
        this.user = profile;
        localStorage.setItem('buddysign_user', JSON.stringify(profile));
      }
      return data?.data;
    }

    throw new Error(data?.message || 'Failed to update child progress');
  }
}

// Create and export singleton instance
const authService = new AuthService();

export default authService;

// Named exports for backward compatibility
export const {
  signup,
  login,
  logout,
  verifyToken,
  getProfile,
  verifySettingsPassword,
  getChildren,
  createChild,
  updateChild,
  deleteChild,
  setActiveChild,
  updateChildProgress,
  isAuthenticated,
  getCurrentUser,
  checkHealth,
} = authService;
