import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';

const HomeScreen = ({ navigation }) => {
  return (
      <View style={styles.contentContainer}>
        <View style={styles.spacer} />
        
        <View style={styles.textContainer1}>
          <Text style={styles.headlineText}>
            Grow Your Business with the Right Investment Partner
          </Text>
        </View>
        
        <View style={styles.textContainer2}>
          <Text style={styles.headlineText}>
            Discover Promising Companies Near You
          </Text>
        </View>
        
        <View style={styles.spacer} />
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.signUpButton} 
            onPress={() => navigation.navigate('Signup')}
          >
            <Text style={styles.signUpButtonText}>Sign Up</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333333',
  },
  headerContainer: {
    padding: 15,
  },
  headerText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '400',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  spacer: {
    flex: 1,
  },
  textContainer1: {
    backgroundColor: '#E0E7F4',
    borderRadius: 20,
    padding: 30,
    marginVertical: 10,
    alignSelf: 'flex-end',
    width: '80%',
  },
  textContainer2: {
    backgroundColor: '#E0E7F4',
    borderRadius: 20,
    padding: 30,
    marginVertical: 10,
    alignSelf: 'flex-start',
    width: '80%',
  },
  headlineText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2B50',
  },
  buttonContainer: {
    marginBottom: 40,
    marginTop: 20,
    alignItems: 'center', // centers the buttons horizontally
  },
  signUpButton: {
    backgroundColor: '#1F2B50',
    borderRadius: 10,
    paddingVertical: 12, // smaller padding
    paddingHorizontal: 40,    
    marginBottom: 15,
    alignItems: 'center',
  },
  signUpButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginButton: {
    borderWidth: 1,
    borderColor: '#1F2B50',
    borderRadius: 10,
    paddingVertical: 12, // smaller padding
    paddingHorizontal: 40, // control width
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loginButtonText: {
    color: '#1F2B50',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;