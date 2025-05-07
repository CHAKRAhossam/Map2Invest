import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Note: We're not calling registerUser here anymore
// import { registerUser } from '../../services/userService';

const SignupScreen = ({ navigation }) => {
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateInputs = () => {
    if (!prenom.trim()) {
      Alert.alert('Missing First Name', 'Please enter your first name.');
      return false;
    }

    if (!nom.trim()) {
      Alert.alert('Missing Last Name', 'Please enter your last name.');
      return false;
    }

    if (!email.trim()) {
      Alert.alert('Missing Email', 'Please enter your email address.');
      return false;
    }

    if (!email.includes('@')) {
      Alert.alert('Invalid Email', "Email address must contain '@'.");
      return false;
    }

    if (!password.trim()) {
      Alert.alert('Missing Password', 'Please enter your password.');
      return false;
    }

    return true;
  };

  const handleSignup = async () => {
    try {
      // Validate all inputs first
      if (!validateInputs()) {
        return;
      }

      setIsLoading(true);

      // Prepare user data according to CreateUserDTO in the Spring backend
      const userData = {
        firstName: prenom,
        lastName: nom,
        email: email,
        password: password
        // Role will be added in the RoleChoiceScreen
      };

      // Store the user data in AsyncStorage for the next screen
      await AsyncStorage.setItem('pendingUserData', JSON.stringify(userData));

      // Navigate to role selection screen
      navigation.navigate('RoleChoice');

    } catch (error) {
      console.error('Error storing user data:', error);
      Alert.alert('Registration Failed', 'An error occurred while processing your information.');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle social media redirects
  const handleSocialLogin = (platform) => {
    let url = '';

    switch(platform) {
      case 'google':
        url = 'https://mail.google.com/';  // Open Gmail login
        break;
      case 'apple':
        url = 'https://www.icloud.com/';  // Open iCloud login
        break;
      case 'facebook':
        url = 'https://www.facebook.com/';  // Open Facebook login
        break;
      default:
        break;
    }

    Linking.openURL(url).catch(err => console.error("Failed to open URL", err));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up an account</Text>

      <TextInput
        placeholder="First name"
        style={styles.input}
        placeholderTextColor="#999"
        value={prenom}
        onChangeText={setPrenom}
      />
      <TextInput
        placeholder="Last name"
        style={styles.input}
        placeholderTextColor="#999"
        value={nom}
        onChangeText={setNom}
      />
      <TextInput
        placeholder="Email"
        style={styles.input}
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Password"
        style={styles.input}
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Text style={styles.socialText}>Continue with</Text>

      <View style={styles.socialRow}>
        {/* Google Logo */}
        <TouchableOpacity style={styles.socialBtn} onPress={() => handleSocialLogin('google')}>
          <Image source={require('../../assets/google-logo.png')} style={styles.socialLogo} />
        </TouchableOpacity>

        {/* Apple Logo with separate styling */}
        <TouchableOpacity style={styles.socialBtn} onPress={() => handleSocialLogin('apple')}>
          <Image source={require('../../assets/apple-logo.png')} style={styles.appleLogo} />
        </TouchableOpacity>

        {/* Facebook Logo */}
        <TouchableOpacity style={styles.socialBtn} onPress={() => handleSocialLogin('facebook')}>
          <Image source={require('../../assets/facebook-logo.png')} style={styles.socialLogo} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.signupBtn, isLoading && styles.disabledBtn]}
        onPress={handleSignup}
        disabled={isLoading}
      >
        <Text style={styles.signupText}>{isLoading ? 'Processing...' : 'Continue'}</Text>
      </TouchableOpacity>

      <View style={styles.imageContainer}>
        <Image source={require('../../assets/image1.png')} style={styles.image} resizeMode="contain" />
        <View style={styles.overlay} />
      </View>
    </View>
  );
};

export default SignupScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1A2B4D',
  },
  input: {
    backgroundColor: '#f2f2f2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    width: '80%',
  },
  socialText: {
    textAlign: 'center',
    color: '#444',
    marginVertical: 15,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
    marginBottom: 20,
  },
  socialBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialLogo: {
    width: 47,   // Set equal width for all logos
    height: 47,  // Set equal height for all logos
    resizeMode: 'contain', // Ensure logos are resized proportionally
  },
  appleLogo: {
    width: 35,   // Make Apple logo slightly larger
    height: 35,  // Adjust according to your preference
    resizeMode: 'contain',
  },
  signupBtn: {
    backgroundColor: '#1A2B4D',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    width: '80%',
  },
  disabledBtn: {
    backgroundColor: '#8896b3', // Lighter color when disabled
  },
  signupText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    marginTop: 30,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)', // transparent white (0.3 = 30% opacity)
  },
});