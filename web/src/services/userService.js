// services/userService.js
import axios from 'axios';

// Base URL for your Spring Boot backend
const API_URL = 'http://localhost:8080';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
    response => response,
    error => {
      // Log detailed error information for debugging
      if (error.response) {
        console.error('API Error Response:', {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers,
          request: {
            method: error.config.method,
            url: error.config.url,
            data: error.config.data
          }
        });
      } else if (error.request) {
        console.error('API Request Error (No Response):', error.request);
      } else {
        console.error('API Error:', error.message);
      }
      return Promise.reject(error);
    }
);

// User service functions
export const userService = {
  /**
   * Set user role after Clerk registration
   * @param {string} role - Either 'INVESTISSEUR' or 'ENTREPRISE'
   * @param {string} userId - Clerk user ID
   * @param {string} token - Clerk authentication token
   */
  setUserRole: async (role, clerkUserId, authToken) => {
    try {
      if (!role || !clerkUserId || !authToken) {
        throw new Error('Missing required parameters for setUserRole');
      }

      // Debug log
      console.log('Setting role with:', {
        role,
        clerkUserId,
        tokenLength: authToken ? authToken.length : 'no token'
      });

      const response = await api.post(
          '/auth/set-role',
          { role },
          {
            headers: {
              'Authorization': `Bearer ${authToken}`,
              'X-Clerk-User-Id': clerkUserId,
            }
          }
      );

      console.log('Role set successfully:', response.data);
      return response.data;
    } catch (error) {
      // Enhanced error handling
      if (error.response) {
        const errorMsg = error.response.data?.error ||
            error.response.data?.message ||
            `API Error: ${error.response.status}`;
        throw new Error(errorMsg);
      }
      throw new Error(error.message || 'Failed to set user role');
    }
  },

  /**
   * Get current user data
   * @param {string} userId - Clerk user ID
   * @param {string} token - Clerk authentication token
   */
  getCurrentUser: async (userId, token) => {
    try {
      if (!userId || !token) {
        throw new Error('Authentication required');
      }

      const response = await api.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Clerk-User-Id': userId,
        },
      });
      return response.data;
    } catch (error) {
      // More detailed error message
      if (error.response) {
        const status = error.response.status;
        if (status === 404) {
          throw new Error('User not found. Please complete registration.');
        } else if (status === 401) {
          throw new Error('Authentication failed. Please sign in again.');
        }
      }
      throw new Error(error.message || 'Failed to fetch user information');
    }
  },

  /**
   * Update user information
   * @param {number} userId - Internal user ID
   * @param {object} userData - Updated user data
   * @param {string} authToken - Clerk authentication token
   */
  updateUser: async (userId, userData, authToken) => {
    try {
      const response = await api.put(`/users/${userId}`, userData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error(error.message || 'Failed to update user information');
    }
  },
};

export default userService;