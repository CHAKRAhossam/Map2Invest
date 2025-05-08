import axios from 'axios';

// Constants for different environments
const LOCAL_IP = '127.0.0.1'; // Your development machine's IP
const EMULATOR_LOCALHOST = '127.0.0.1'; // Special IP for Android emulator to reach host machine

// Determine which base URL to use based on environment
const getBaseUrl = () => {
  // If running on an emulator, use the special Android emulator localhost equivalent
  // This is a simplified example - in a real app, you'd detect the environment more robustly
  const isEmulator = true; // Set to true since we're likely using an emulator based on your error logs

  if (isEmulator) {
    return `http://${EMULATOR_LOCALHOST}:8080`;
  } else {
    // For physical devices, use the actual IP address of your development machine
    return `http://${LOCAL_IP}:8080`;
  }
};

// Base URL matching your Spring backend implementation's endpoint structure
const API_URL = `${getBaseUrl()}/users`;

// Enhanced axios instance with better error logging
const api = axios.create({
  timeout: 10000, // 10 seconds timeout
});

// Add request interceptor for logging
api.interceptors.request.use(
  config => {
    console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
    if (config.data) {
      console.log('Request data:', JSON.stringify(config.data, null, 2));
    }
    return config;
  },
  error => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
api.interceptors.response.use(
  response => {
    console.log(`API Response: ${response.status} from ${response.config.url}`);
    return response;
  },
  error => {
    if (error.response) {
      console.error(`API Error: ${error.response.status} from ${error.config.url}`);
      console.error('Response data:', error.response.data);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Error setting up request:', error.message);
    }
    return Promise.reject(error);
  }
);

// Get all users
export const getUsers = async () => {
  try {
    const response = await api.get(API_URL);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Register a new user - updated to match Spring backend
export const registerUser = async (userData) => {
  try {
    // Make sure the role is properly formatted for the backend
    if (userData.role && typeof userData.role === 'string') {
      userData.role = userData.role.toUpperCase();
    }

    console.log('Registering user with final data:', userData);
    const response = await api.post(`${API_URL}/register`, userData);
    return response.data;
  } catch (error) {
    console.error('Error details in registerUser:', error);
    throw error;
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    const response = await api.post(`${API_URL}/login`, {
      email,
      password
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Update user
export const updateUser = async (id, userData) => {
  try {
    const response = await api.put(`${API_URL}/${id}`, userData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Delete user
export const deleteUser = async (id) => {
  try {
    const response = await api.delete(`${API_URL}/${id}`);
    return response.status;
  } catch (error) {
    throw error;
  }
};

// Test the connection to verify network connectivity
export const testConnection = async () => {
  try {
    // Use a simpler endpoint for testing
    const testUrl = `${getBaseUrl()}/health`; // Assuming your Spring app has a health endpoint
    console.log('Testing connection to:', testUrl);

    const response = await api.get(testUrl, {
      timeout: 5000 // 5 second timeout
    });

    return {
      status: response.status,
      success: true,
      message: 'Connection successful'
    };
  } catch (error) {
    console.error('Connection test failed:', error.message);
    return {
      success: false,
      error: error.message,
      message: 'Connection failed'
    };
  }
};