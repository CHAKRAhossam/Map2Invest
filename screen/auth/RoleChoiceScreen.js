import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, SafeAreaView } from 'react-native';


const RoleChoiceScreen = ({ navigation }) => {
  const handleSelectRole = (role) => {
    if (role === 'Company') {
      navigation.navigate('CompanyForm');
    } else {
      navigation.navigate('InvestorForm');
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
                style={styles.roleButton} 
                onPress={() => handleSelectRole('Company')}>
                <Text style={styles.buttonText}>Company</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.roleButton} 
                onPress={() => handleSelectRole('Investor')}>
                <Text style={styles.buttonText}>Investor</Text>
              </TouchableOpacity>
            </View>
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
    paddingHorizontal: 20,    borderRadius: 10,
    borderRadius: 8, 
    marginBottom: 15,
    alignSelf: 'center', 
    minWidth: 180, //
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
});

export default RoleChoiceScreen;
