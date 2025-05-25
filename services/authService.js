import AsyncStorage from '@react-native-async-storage/async-storage';

// Key for storing user data in AsyncStorage
const USER_STORAGE_KEY = 'user_data';

// Save the current user data to AsyncStorage
export const saveUser = async (userData) => {
  try {
    // Convert the user object to a JSON string
    const jsonUserData = JSON.stringify(userData);
    await AsyncStorage.setItem(USER_STORAGE_KEY, jsonUserData);
    console.log('User data saved successfully');
    return true;
  } catch (error) {
    console.error('Error saving user data:', error);
    return false;
  }
};

// Get the current user from AsyncStorage
export const getCurrentUser = async () => {
  try {
    const jsonUserData = await AsyncStorage.getItem(USER_STORAGE_KEY);
    if (jsonUserData) {
      const userData = JSON.parse(jsonUserData);
      console.log('User data retrieved successfully');
      return userData;
    }
    return null; // No user found
  } catch (error) {
    console.error('Error retrieving user data:', error);
    return null;
  }
};

// Clear the current user data (logout)
export const clearUser = async () => {
  try {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    console.log('User data cleared successfully');
    return true;
  } catch (error) {
    console.error('Error clearing user data:', error);
    return false;
  }
};

// Check if a user is logged in
export const isLoggedIn = async () => {
  try {
    const userData = await getCurrentUser();
    return userData !== null;
  } catch (error) {
    console.error('Error checking login status:', error);
    return false;
  }
};

// Get the role of the current user
export const getUserRole = async () => {
  try {
    const userData = await getCurrentUser();
    return userData ? userData.role : null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
};