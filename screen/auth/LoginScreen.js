import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { Alert } from 'react-native';
import { loginUser } from '../../services/userService';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Input validation
    if (!email.trim() && !password.trim()) {
      Alert.alert('Missing Information', 'Please fill in both email and password.');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Missing Email', 'Please enter your email address.');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Invalid Email', "Email address must contain '@'.");
      return;
    }

    if (!password.trim()) {
      Alert.alert('Missing Password', 'Please enter your password.');
      return;
    }

    // All validation checks passed, proceed with login
    try {
      setIsLoading(true);
      const userData = await loginUser(email, password);

      // Login successful
      console.log('Login successful:', userData);


      // Navigate based on user role if needed
      if (userData.role) {
        // Navigate to appropriate dashboard based on user role
        switch(userData.role) {
          case 'INVESTISSEUR':
            navigation.navigate('InvestisseurDashboard');
            break;
          case 'ENTREPRISE':
            navigation.navigate('EntrepriseDashboard');
            break;
          default:
            navigation.navigate('Home');
        }
      } else {
        // Default navigation if no role or role handling
        navigation.navigate('Home');
      }
    } catch (error) {
      // Handle login errors
      console.error('Login error:', error);

      // Display appropriate error message
      if (error.response && error.response.status === 401) {
        Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
      } else {
        Alert.alert(
          'Login Error',
          'Unable to connect to the server. Please check your internet connection and try again.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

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

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
        <Text style={styles.link}>Need an account? Sign up here</Text>
      </TouchableOpacity>

      <View style={styles.imageContainer}>
        <Image source={require('../../assets/image1.png')} style={styles.image} resizeMode="contain" />
        <View style={styles.overlay} />
      </View>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1A2B4D',
  },
  input: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    width: '80%',
  },
  button: {
    backgroundColor: '#1A2B4D',
    padding: 15,
    borderRadius: 10,
    width: '80%',
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    color: '#1A2B4D',
    textAlign: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 250,
    marginTop: 30,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
});