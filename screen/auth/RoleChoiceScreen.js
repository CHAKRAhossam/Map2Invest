import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerUser } from '../../services/userService';
import { useRoute } from '@react-navigation/native'; // Add this import

const RoleChoiceScreen = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(false);
  const route = useRoute(); // Initialize the route object

  // Get the userId from route params if it exists
  const { userId } = route.params || {};

  const handleSelectRole = async (role) => {
    setIsLoading(true);

    try {
      // Get stored user data from AsyncStorage
      const userData = await AsyncStorage.getItem('pendingUserData');

      if (!userData) {
        Alert.alert('Error', 'User information not found. Please sign up again.');
        navigation.navigate('Signup');
        return;
      }

      // Parse the stored user data
      const parsedUserData = JSON.parse(userData);

      // Add the selected role to the user data - CRITICAL FIX:
      // Ensure the role is sent in the format expected by the backend
      const completeUserData = {
        ...parsedUserData,
        role: role.toUpperCase() // Backend expects COMPANY or INVESTOR
      };

      console.log('Registering user with data:', completeUserData);

      // Now register the user with the complete data including role
      const result = await registerUser(completeUserData);

      console.log('Registration successful:', result);
      const registeredUserId = result.id || userId; // Use the ID from result or route params

      // Store user token or ID if returned from the backend
      if (result.token) {
        await AsyncStorage.setItem('userToken', result.token);
      }

      if (result.userId) {
        await AsyncStorage.setItem('userId', result.userId.toString());
      } else if (registeredUserId) {
        await AsyncStorage.setItem('userId', registeredUserId.toString());
      }

      // Clear the stored pending user data as it's no longer needed
      await AsyncStorage.removeItem('pendingUserData');

      // Show success message
      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully!',
        [{
          text: 'OK',
          onPress: () => {
            // Determine which form to navigate to based on role
            if (role === 'ENTREPRISE') {
              navigation.navigate('CompanyForm', { userId: registeredUserId });
            } else {
              navigation.navigate('InvestorForm', { userId: registeredUserId });
            }
          }
        }]
      );

    } catch (error) {
      // Handle different types of errors
      let errorMessage = 'Registration failed. Please try again.';

      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);

        if (error.response.status === 400) {
          // Extract more detailed error message if available
          errorMessage = error.response.data?.message ||
                        'Email may already be in use or data format is incorrect.';
        } else {
          errorMessage = `Server error: ${error.response.status}`;
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error('Error request:', error.request);
        errorMessage = 'No response from server. Please check your connection.';
      } else {
        // Something happened in setting up the request
        console.error('Error message:', error.message);
      }

      Alert.alert('Registration Failed', errorMessage);

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftContainer}>
        {/* Center text and buttons together */}
        <View style={styles.centerContent}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>Before you jump in,</Text>
            <Text style={styles.title}>choose your status.</Text>
          </View>
          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={[styles.roleButton, isLoading && styles.disabledButton]}
              onPress={() => handleSelectRole('ENTREPRISE')}
              disabled={isLoading}>
              <Text style={styles.buttonText}>Company</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleButton, isLoading && styles.disabledButton]}
              onPress={() => handleSelectRole('INVESTISSEUR')}
              disabled={isLoading}>
              <Text style={styles.buttonText}>Investor</Text>
            </TouchableOpacity>
          </View>

          {/* Loading indicator */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#1F2B50" />
              <Text style={styles.loadingText}>Registering...</Text>
            </View>
          )}
        </View>

        {/* Bottom illustration */}
        <View style={styles.illustrationContainer}>
          <Image
            source={require('../../assets/image2.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#333333',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContainer: {
    flex: 1,
    backgroundColor: '#E0E7F4',
    padding: 20,
    justifyContent: 'space-between',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center', // center text and buttons vertically
    alignItems: 'center',
  },
  textContainer: {
    marginBottom: 30,
    alignItems: 'center', // center text horizontally
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2B50',
    lineHeight: 40,
    textAlign: 'center',
  },
  buttonsContainer: {
    width: '100%',
    paddingHorizontal: 20,
  },
  roleButton: {
    backgroundColor: '#1F2B50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 15,
    alignSelf: 'center',
    minWidth: 180,
  },
  disabledButton: {
    backgroundColor: '#8896b3', // Lighter color when disabled
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  illustrationContainer: {
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  illustration: {
    width: '100%',
    height: 200, // you can adjust the size here
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#1F2B50',
    fontSize: 16,
  }
});

export default RoleChoiceScreen;