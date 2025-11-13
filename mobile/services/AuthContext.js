import React, { createContext, useState, useContext, useEffect } from 'react';
import { getCurrentUser, saveUser, clearUser } from './authService';

// Create the context
export const AuthContext = createContext();

// Provider component that wraps your app and makes auth object available to any
// child component that calls useAuth().
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load stored user data on app start
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await getCurrentUser();
        if (userData) {
          setUser(userData);
        }
      } catch (error) {
        console.error('Failed to load user data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Login function that stores user data and updates state
  const login = async (userData) => {
    try {
      await saveUser(userData);
      setUser(userData);
      return true;
    } catch (error) {
      console.error('Login error in context:', error);
      return false;
    }
  };

  // Logout function that clears stored user data and updates state
  const logout = async () => {
    try {
      await clearUser();
      setUser(null);
      return true;
    } catch (error) {
      console.error('Logout error in context:', error);
      return false;
    }
  };

  // Make the context object with user state and auth methods
  const value = {
    user,
    loading,
    login,
    logout,
    isLoggedIn: !!user,
    userRole: user?.role || null,
  };

  // Return the provider with the context value
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// Custom hook to use the auth context
export function useAuth() {
  return useContext(AuthContext);
}