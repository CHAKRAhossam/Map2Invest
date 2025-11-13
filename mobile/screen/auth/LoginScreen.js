import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { Alert } from 'react-native';
import { loginUser } from '../../services/userService';
import { useAuth } from '../../services/AuthContext'; // adjust the path based on where you saved it

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateInputs = () => {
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

  const handleLogin = async () => {
    if (!validateInputs()) return;

    try {
      setIsLoading(true);
      const userData = await loginUser(email, password);
      login(userData); // store globally
      console.log('Login successful:', userData);

      if (userData.role) {
        switch(userData.role) {
          case 'INVESTISSEUR':
            navigation.navigate('InvestorDashboard');
            break;
          case 'ENTREPRISE':
            navigation.navigate('CompanyDashboard');
            break;
          default:
            navigation.navigate('Home');
        }
      } else {
        navigation.navigate('Home');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.response && error.response.status === 401) {
        Alert.alert('Login Failed', 'Invalid email or password. Please try again.');
      } else {
        Alert.alert('Login Error', 'Unable to connect to the server. Please check your internet connection and try again.');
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