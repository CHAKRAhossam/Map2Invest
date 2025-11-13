import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView,
  Image 
} from 'react-native';

const CompanySuccess = ({ navigation }) => {
    const handleContinue = () => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'CompanyDashboard' }],
        });
      };
      

  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.container}>
        <View style={styles.contentContainer}>
          <View style={styles.imageContainer}>
            <Image
              source={require('../../assets/success.png')} // Replace with your image path
              style={styles.image}
              resizeMode="contain"
            />
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.title}>Company</Text>
            <Text style={styles.subtitle}>successfully added</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'flex-end',
    paddingBottom: 50, // adds bottom space
    justifyContent: 'flex-end', 
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '80%',
    height: '80%',
  },
  textContainer: {
    backgroundColor: '#E0E7F4',
    padding: 30,
    borderRadius: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2B50',
  },
  subtitle: {
    fontSize: 24,
    color: '#1F2B50',
  },
  continueButton: {
    backgroundColor: '#1F2B50',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CompanySuccess;