// services/authService.js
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

export const authService = {
    setAuthData: (token, userId) => {
        localStorage.setItem('clerkToken', token);
        localStorage.setItem('clerkUserId', userId);
    },

    clearAuthData: () => {
        localStorage.removeItem('clerkToken');
        localStorage.removeItem('clerkUserId');
    },

    getAuthHeaders: (token, userId) => {
        return {
            'Authorization': `Bearer ${token}`,
            'X-Clerk-User-Id': userId
        };
    },

    /**
     * Ensures the user exists in our backend system
     * @param {string} userId - Clerk user ID
     * @param {string} token - Clerk authentication token
     * @param {string} email - User's email address
     * @param {string} firstName - User's first name (optional)
     * @param {string} lastName - User's last name (optional)
     * @param {string} password - User's password (optional, will use default if not provided)
     * @returns {Promise<Object>} The user data from the backend
     */
    ensureUserExists: async (userId, token, email, firstName = null, lastName = null, password = null) => {
        if (!userId || !token || !email) {
            throw new Error('Missing required parameters: userId, token, and email are required');
        }

        const headers = authService.getAuthHeaders(token, userId);

        try {
            console.log('Checking if user exists:', { userId, email });
            // First, try to get the user
            const response = await api.get('/auth/me', { headers });
            console.log('User exists in backend:', response.data);
            return response.data;
        } catch (error) {
            // If the error is not a 404, rethrow it
            if (!error.response || error.response.status !== 404) {
                console.error('Unexpected error checking user:', error);
                throw error;
            }

            // User doesn't exist, create them with all available information
            console.log('User not found, creating new user with email:', email);
            try {
                const userData = {
                    email,
                    firstName,
                    lastName,
                    password
                };

                // Remove undefined or null values
                Object.keys(userData).forEach(key =>
                    (userData[key] === undefined || userData[key] === null) && delete userData[key]
                );

                console.log('Sending user data to backend:', userData);

                const createResponse = await api.post(
                    '/auth/register-clerk-user',
                    userData,
                    { headers }
                );

                console.log('User created successfully:', createResponse.data);
                return createResponse.data;
            } catch (createError) {
                console.error('Failed to create user:', createError);
                // Add more specific error information
                if (createError.response && createError.response.data) {
                    throw new Error(`Failed to create user: ${JSON.stringify(createError.response.data)}`);
                }
                throw createError;
            }
        }
    }
};

export default authService;