import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Modal
} from 'react-native';
import { createEntreprise } from '../../services/EntrepriseService';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CompanyForm = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    registrationNumber: '',
    phoneNumber: '+212',
    longitude: null,
    latitude: null,
    businessSector: '',
    description: '',
    profilePic: null
  });

  // Modal visibility states
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [sectorModalVisible, setSectorModalVisible] = useState(false);

  // Location and sector options
  const locations = [
    "Casablanca", "Rabat", "Marrakech", "Fès",
    "Agadir", "Tanger", "Oujda", "Meknès", "El Jadida"
  ];

  // City coordinates (approximate) - in real app these would be more precise
  const cityCoordinates = {
    "Casablanca": { latitude: 33.5731, longitude: -7.5898 },
    "Rabat": { latitude: 34.0209, longitude: -6.8416 },
    "Marrakech": { latitude: 31.6295, longitude: -7.9811 },
    "Fès": { latitude: 34.0181, longitude: -5.0078 },
    "Agadir": { latitude: 30.4278, longitude: -9.5981 },
    "Tanger": { latitude: 35.7595, longitude: -5.8340 },
    "Oujda": { latitude: 34.6805, longitude: -1.9005 },
    "Meknès": { latitude: 33.8935, longitude: -5.5547 },
    "El Jadida": { latitude: 33.2316, longitude: -8.5007 }
  };

  const sectors = [
    "Technology", "Retail", "Healthcare", "Education",
    "Finance", "Manufacturing", "Transportation", "Agriculture", "Construction"
  ];

  // Fetch user ID on component mount
  useEffect(() => {
    const getUserId = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('userId');
        if (storedUserId) {
          setUserId(parseInt(storedUserId));
        } else {
          Alert.alert("Error", "Please login before creating a company profile");
          navigation.navigate('Login');
        }
      } catch (error) {
        console.error("Failed to get user ID:", error);
        Alert.alert("Error", "Authentication error, please login again");
        navigation.navigate('Login');
      }
    };

    getUserId();
  }, []);

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });

    // If selecting a city, also update coordinates
    if (field === 'location' && cityCoordinates[value]) {
      setFormData(prevState => ({
        ...prevState,
        [field]: value,
        longitude: cityCoordinates[value].longitude,
        latitude: cityCoordinates[value].latitude
      }));
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need access to your media library.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const selectedAsset = result.assets[0];

      // Get the file extension from URI
      const uriParts = selectedAsset.uri.split('.');
      const fileExtension = uriParts[uriParts.length - 1];

      // Create a file object with the right format for the API
      const imageFile = {
        uri: selectedAsset.uri,
        name: `profile_picture.${fileExtension}`,
        type: `image/${fileExtension}`
      };

      setFormData({ ...formData, profilePic: imageFile });
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission to access location was denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setFormData(prevState => ({
        ...prevState,
        longitude: location.coords.longitude,
        latitude: location.coords.latitude,
        location: 'Current Location' // Custom location name
      }));
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get your current location');
    }
  };

  const isFormValid = () => {
    if (!userId) {
      Alert.alert("Error", "You must be logged in to create a company profile");
      return false;
    }
    if (!formData.name) {
      Alert.alert("Missing Information", "Please enter the company name.");
      return false;
    }
    if (!formData.registrationNumber) {
      Alert.alert("Missing Information", "Please enter the company registration number.");
      return false;
    }
    if (!formData.phoneNumber || formData.phoneNumber === '+212') {
      Alert.alert("Missing Information", "Please enter a valid phone number.");
      return false;
    }
    if (!formData.longitude || !formData.latitude) {
      Alert.alert("Missing Information", "Please select a location.");
      return false;
    }
    if (!formData.businessSector) {
      Alert.alert("Missing Information", "Please select a business sector.");
      return false;
    }
    if (!formData.description) {
      Alert.alert("Missing Information", "Please enter a company description.");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;

    try {
      setLoading(true);

      // Prepare data for API
      const entrepriseData = {
        userId: userId,
        name: formData.name,
        registrationNumber: formData.registrationNumber,
        phoneNumber: formData.phoneNumber,
        longitude: formData.longitude,
        latitude: formData.latitude,
        businessSector: formData.businessSector,
        description: formData.description,
        profilePic: formData.profilePic
      };

      // Call API service
      const result = await createEntreprise(entrepriseData);
      console.log('Company created:', result);

      // Show success and navigate
      Alert.alert(
        "Success",
        "Your company profile has been created successfully!",
        [{ text: "OK", onPress: () => navigation.navigate('CompanySuccess', { entreprise: result }) }]
      );
    } catch (error) {
      console.error('Error creating company:', error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to create company profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Company Information</Text>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Full company name"
            value={formData.name}
            onChangeText={(text) => handleChange('name', text)}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Company registration number</Text>
          <TextInput
            style={styles.input}
            placeholder="Registration number"
            value={formData.registrationNumber}
            onChangeText={(text) => handleChange('registrationNumber', text)}
            keyboardType="default"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            placeholder="+212"
            value={formData.phoneNumber}
            onChangeText={(text) => handleChange('phoneNumber', text)}
            keyboardType="phone-pad"
          />
        </View>

        {/* Location Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Location</Text>
          <View style={styles.locationContainer}>
            <TouchableOpacity
              style={styles.selectInput}
              onPress={() => setLocationModalVisible(true)}
            >
              <Text style={formData.location ? styles.selectValue : styles.selectPlaceholder}>
                {formData.location || 'Select a city'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.getCurrentLocationButton}
              onPress={getCurrentLocation}
            >
              <Text style={styles.getCurrentLocationText}>Current</Text>
            </TouchableOpacity>
          </View>

          {/* Location Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={locationModalVisible}
            onRequestClose={() => setLocationModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select a City</Text>
                <ScrollView>
                  {locations.map((location, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.modalItem}
                      onPress={() => {
                        handleChange('location', location);
                        setLocationModalVisible(false);
                      }}
                    >
                      <Text style={[
                        styles.modalItemText,
                        formData.location === location && styles.selectedItemText
                      ]}>
                        {location}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setLocationModalVisible(false)}
                >
                  <Text style={styles.modalCloseButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>

        {/* Business Sector Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Business sector</Text>
          <TouchableOpacity
            style={styles.selectInput}
            onPress={() => setSectorModalVisible(true)}
          >
            <Text style={formData.businessSector ? styles.selectValue : styles.selectPlaceholder}>
              {formData.businessSector || 'Select a sector'}
            </Text>
          </TouchableOpacity>

          {/* Sector Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={sectorModalVisible}
            onRequestClose={() => setSectorModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Select a Sector</Text>
                <ScrollView>
                  {sectors.map((sector, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.modalItem}
                      onPress={() => {
                        handleChange('businessSector', sector);
                        setSectorModalVisible(false);
                      }}
                    >
                      <Text style={[
                        styles.modalItemText,
                        formData.businessSector === sector && styles.selectedItemText
                      ]}>
                        {sector}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setSectorModalVisible(false)}
                >
                  <Text style={styles.modalCloseButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(text) => handleChange('description', text)}
            placeholder="Describe your company and services"
            placeholderTextColor="#999"
            multiline={true}
            blurOnSubmit={true}
            returnKeyType="default"
            maxLength={1000}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Profile picture</Text>
          <TouchableOpacity style={styles.selectProfileButton} onPress={pickImage}>
            <Text style={styles.selectProfileText}>Select Profile Picture</Text>
          </TouchableOpacity>
          {formData.profilePic && (
            <Image
              source={{ uri: formData.profilePic.uri }}
              style={styles.previewImage}
            />
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.continueButtonText}>Create Company</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  formContainer: {
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2B50',
    marginBottom: 30,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#1F2B50',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectInput: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    justifyContent: 'center',
    height: 50,
    flex: 3,
  },
  getCurrentLocationButton: {
    backgroundColor: '#1F2B50',
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginLeft: 10,
    flex: 1,
  },
  getCurrentLocationText: {
    color: 'white',
    fontWeight: '500',
  },
  selectValue: {
    fontSize: 16,
    color: '#000',
  },
  selectPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  selectProfileButton: {
    backgroundColor: '#1F2B50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  selectProfileText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    marginVertical: 10,
    borderWidth: 2,
    borderColor: '#1F2B50',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  continueButton: {
    backgroundColor: '#1F2B50',
    borderRadius: 10,
    padding: 16,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1F2B50',
    borderRadius: 10,
    padding: 16,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#1F2B50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    maxHeight: '70%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#1F2B50',
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
  },
  modalItemText: {
    fontSize: 16,
  },
  selectedItemText: {
    color: '#1F2B50',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#1F2B50',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default CompanyForm;