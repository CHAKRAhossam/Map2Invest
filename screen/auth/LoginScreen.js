import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Alert } from 'react-native'; 

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');


  const handleLogin = () => {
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
  
    // All checks passed
    navigation.navigate('RoleChoice');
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
      />
      <TextInput
        placeholder="Password"
        style={styles.input}
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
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
