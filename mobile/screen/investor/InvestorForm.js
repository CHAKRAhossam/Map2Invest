import React, { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRoute } from '@react-navigation/native';
import MapView, { Marker } from 'react-native-maps';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createInvestisseur } from '../../services/InvestisseurService';

const { width, height } = Dimensions.get('window');

const InvestorForm = ({ navigation }) => {
  const route = useRoute();
  const { userId } = route.params || {};

  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '+212',
    location: '',
    investorType: '',
    budget: '',
    description: '',
    profilePic: null,
    latitude: null,
    longitude: null
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [investorTypeModalVisible, setInvestorTypeModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [locationPermission, setLocationPermission] = useState(null);
  const [markerCoordinate, setMarkerCoordinate] = useState(null);
  const [initialRegion, setInitialRegion] = useState({
    latitude: 31.7917, // Default to Morocco's central coordinates
    longitude: -7.0926,
    latitudeDelta: 10,
    longitudeDelta: 10,
  });
  const [geocodingError, setGeocodingError] = useState(null);

  // Locations array
  const locations = [
    "Casablanca",
    "Rabat",
    "Marrakech",
    "Fez",
    "Tangier",
    "Agadir",
    "Meknes",
    "Oujda",
    "Kenitra",
    "Tetouan"
  ];

  // City coordinates for when user selects from dropdown
  const cityCoordinates = {
    "Casablanca": { latitude: 33.5731, longitude: -7.5898 },
    "Rabat": { latitude: 34.0209, longitude: -6.8416 },
    "Marrakech": { latitude: 31.6295, longitude: -7.9811 },
    "Fez": { latitude: 34.0181, longitude: -5.0078 },
    "Tangier": { latitude: 35.7595, longitude: -5.8340 },
    "Agadir": { latitude: 30.4278, longitude: -9.5981 },
    "Meknes": { latitude: 33.8935, longitude: -5.5547 },
    "Oujda": { latitude: 34.6805, longitude: -1.9005 },
    "Kenitra": { latitude: 34.2610, longitude: -6.5802 },
    "Tetouan": { latitude: 35.5889, longitude: -5.3626 }
  };

  // Investor types
  const investorTypes = [
    "Angel Investor",
    "Venture Capitalist",
    "Private Equity Investor",
    "Corporate Investor",
    "Real Estate Investor",
    "Impact Investor",
    "Seed Investor",
    "Institutional Investor"
  ];

  // Request location permission and get initial location
  useEffect(() => {
    const getLocationWithTimeout = async () => {
      try {
        setLoading(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocationPermission(status === 'granted');

        if (status === 'granted') {
          // Create a promise for getting location with timeout
          const locationPromise = Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced, // Using balanced accuracy for faster results
            timeout: 15000 // 15 second timeout
          });

          // Set a timeout to handle potential hang
          const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Location request timed out')), 15000);
          });

          // Race the promises
          const location = await Promise.race([locationPromise, timeoutPromise]);

          const { latitude, longitude } = location.coords;

          setInitialRegion({
            latitude,
            longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          });

          // Set both marker and form data coordinates
          setMarkerCoordinate({ latitude, longitude });

          // Directly update formData with coordinates
          setFormData(prevState => ({
            ...prevState,
            latitude,
            longitude
          }));

          // Try to get address from coordinates with error handling
          try {
            const geocodePromise = Location.reverseGeocodeAsync({
              latitude,
              longitude
            });

            // Set another timeout for geocoding
            const geocodeTimeoutPromise = new Promise((_, reject) => {
              setTimeout(() => reject(new Error('Geocoding timed out')), 10000);
            });

            const geocode = await Promise.race([geocodePromise, geocodeTimeoutPromise]);

            if (geocode && geocode.length > 0) {
              const address = geocode[0];
              const locationName = address.city || address.region || address.country;

              // Only set if we got a valid location name
              if (locationName) {
                setFormData(prevState => ({
                  ...prevState,
                  location: locationName
                }));
                setGeocodingError(null);
              }
            }
          } catch (geocodeError) {
            console.warn("Geocoding error:", geocodeError);
            setGeocodingError("Couldn't retrieve address from coordinates. Please select a city manually.");
            // Don't show Alert here, just set the error state
          }
        }
      } catch (error) {
        console.warn("Error getting location:", error);
        Alert.alert(
          "Location Error",
          "Unable to get your current location. Please select a city manually.",
          [{ text: "OK" }]
        );
      } finally {
        setLoading(false);
      }
    };

    getLocationWithTimeout();
  }, []);

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const pickImage = async () => {
    try {
      // Request permissions for media library
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need access to your media library.');
        return;
      }

      // Fixed: Use MediaTypeOptions instead of MediaType
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images, // Fixed property name
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8, // Reduced quality for smaller file size
      });

      // Check if image was picked
      if (!result.canceled) {
        // Create a file object compatible with our uploadProfilePicture function
        const imageUri = result.assets[0].uri;
        const fileInfo = {
          uri: imageUri,
          type: 'image/jpeg', // We can assume JPEG from ImagePicker with quality < 1
          name: 'profile_picture.jpg' // Fixed property name from fileName to name
        };

        setFormData({ ...formData, profilePic: fileInfo });
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to select image. Please try again.");
    }
  };

  const isFormValid = () => {
    if (!formData.name) {
      Alert.alert("Missing Information", "Please enter your name or organization name.");
      return false;
    }
    if (!formData.phoneNumber || formData.phoneNumber === '+212') {
      Alert.alert("Missing Information", "Please enter a valid phone number.");
      return false;
    }
    if (!formData.location) {
      Alert.alert("Missing Information", "Please enter your location.");
      return false;
    }
    if (formData.latitude === null || formData.longitude === null) {
      Alert.alert("Missing Information", "Please select your location on the map.");
      return false;
    }
    if (!formData.investorType) {
      Alert.alert("Missing Information", "Please select investor type.");
      return false;
    }
    if (!formData.budget) {
      Alert.alert("Missing Information", "Please enter your budget.");
      return false;
    }
    if (!formData.description) {
      Alert.alert("Missing Information", "Please enter a description.");
      return false;
    }
    if (!formData.profilePic) {
      Alert.alert("Missing Information", "Please select a profile picture.");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (isFormValid()) {
      try {
        setSubmitting(true);

        // Create data object to send to the API
        const investorData = {
          userId: userId,
          name: formData.name,
          phoneNumber: formData.phoneNumber,
          location: formData.location,
          typeOfInvestments: formData.investorType, // Updated to match API schema
          budget: parseFloat(formData.budget), // Convert string to number
          description: formData.description,
          latitude: formData.latitude,
          longitude: formData.longitude,
          profilePic: formData.profilePic // This should be handled by your service
        };

        // Use our service to create the investor
        const result = await createInvestisseur(investorData);

        console.log("Investor created successfully:", result);

        // Show success and navigate
        Alert.alert("Success", "Your investor profile has been created successfully!", [
          { text: "OK", onPress: () => navigation.navigate('InvestorSuccess') }
        ]);
      } catch (error) {
        console.error("Error submitting form:", error);

        // Extract error message for user
        const errorMessage = error.response?.data?.message ||
                            error.response?.data?.error ||
                            error.message ||
                            "An unknown error occurred";

        Alert.alert("Error", `Failed to create investor profile: ${errorMessage}`);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const handleMapPress = (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    // Update both the marker state and form data
    setMarkerCoordinate({ latitude, longitude });

    // Update the formData with the new coordinates
    setFormData(prevState => ({
      ...prevState,
      latitude,
      longitude
    }));

    // Reverse geocode with error handling
    const reverseGeocode = async () => {
      try {
        setGeocodingError(null);

        // Create a promise for geocoding with timeout
        const geocodePromise = Location.reverseGeocodeAsync({
          latitude,
          longitude
        });

        // Set timeout for geocoding
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Geocoding timed out')), 10000);
        });

        const geocode = await Promise.race([geocodePromise, timeoutPromise]);

        if (geocode.length > 0) {
          const address = geocode[0];
          const locationName = address.city || address.region || address.country;

          if (locationName) {
            setFormData(prevState => ({
              ...prevState,
              location: locationName
            }));
          }
        }
      } catch (error) {
        console.warn("Error reverse geocoding:", error);
        setGeocodingError("Couldn't retrieve address from coordinates. City name will remain unchanged.");
      }
    };

    reverseGeocode();
  };

  const handleLocationSelect = (location) => {
    handleChange('location', location);
    setLocationModalVisible(false);

    // Update coordinates based on selected city
    if (cityCoordinates[location]) {
      const { latitude, longitude } = cityCoordinates[location];

      // Update coordinates in form data
      handleChange('latitude', latitude);
      handleChange('longitude', longitude);

      // Also update the marker coordinate state
      setMarkerCoordinate({ latitude, longitude });

      // Update map region when showing the map
      setInitialRegion({
        latitude,
        longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }

    // Show map for precise location selection
    setMapModalVisible(true);
  };

  const showMap = () => {
    setMapModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      <ScrollView style={styles.container}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Investor Information</Text>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Full name or Organisation name</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={formData.name}
              onChangeText={(text) => handleChange('name', text)}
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
                style={styles.locationInput}
                onPress={() => setLocationModalVisible(true)}
              >
                <Text style={formData.location ? styles.selectValue : styles.placeholderText}>
                  {formData.location || 'Select a city'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mapButton}
                onPress={showMap}
              >
                <Ionicons name="map-outline" size={24} color="#1F2B50" />
              </TouchableOpacity>
            </View>

            {geocodingError && (
              <Text style={styles.errorText}>{geocodingError}</Text>
            )}

            {formData.latitude && formData.longitude && (
              <Text style={styles.coordinatesText}>
                Lat: {formData.latitude.toFixed(4)}, Long: {formData.longitude.toFixed(4)}
              </Text>
            )}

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
                        onPress={() => handleLocationSelect(location)}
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

            {/* Map Modal */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={mapModalVisible}
              onRequestClose={() => setMapModalVisible(false)}
            >
              <View style={styles.modalContainer}>
                <View style={styles.mapModalContent}>
                  <Text style={styles.modalTitle}>Select Exact Location</Text>
                  <Text style={styles.mapInstructions}>Tap on the map to select your location</Text>

                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#1F2B50" />
                      <Text>Loading map...</Text>
                    </View>
                  ) : (
                    <View style={styles.mapContainer}>
                      <MapView
                        style={styles.map}
                        initialRegion={initialRegion}
                        onPress={handleMapPress}
                      >
                        {/* Use the separate marker state instead of reading from formData */}
                        {markerCoordinate && (
                          <Marker
                            coordinate={markerCoordinate}
                            title="Your Location"
                            pinColor="red"
                            identifier="userLocation"
                          />
                        )}
                      </MapView>
                    </View>
                  )}

                  <View style={styles.mapButtonsContainer}>
                    <TouchableOpacity
                      style={styles.mapConfirmButton}
                      onPress={() => setMapModalVisible(false)}
                    >
                      <Text style={styles.mapConfirmButtonText}>Confirm Location</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.mapCancelButton}
                      onPress={() => setMapModalVisible(false)}
                    >
                      <Text style={styles.mapCancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Type of investor</Text>
            <TouchableOpacity
              style={styles.selectorContainer}
              onPress={() => setInvestorTypeModalVisible(true)}
            >
              <Text
                style={[
                  styles.selector,
                  !formData.investorType && styles.placeholderText
                ]}
              >
                {formData.investorType || "Select investor type"}
              </Text>
              <View style={styles.selectorIcon}>
                <Ionicons name="chevron-down" size={24} color="#aaaaaa" />
              </View>
            </TouchableOpacity>

            {/* Investor Type Modal */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={investorTypeModalVisible}
              onRequestClose={() => setInvestorTypeModalVisible(false)}
            >
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Select Investor Type</Text>
                  <ScrollView>
                    {investorTypes.map((type, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.modalItem}
                        onPress={() => {
                          handleChange('investorType', type);
                          setInvestorTypeModalVisible(false);
                        }}
                      >
                        <Text style={[
                          styles.modalItemText,
                          formData.investorType === type && styles.selectedItemText
                        ]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={styles.modalCloseButton}
                    onPress={() => setInvestorTypeModalVisible(false)}
                  >
                    <Text style={styles.modalCloseButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Budget</Text>
            <View style={styles.budgetContainer}>
              <TextInput
                style={styles.budgetInput}
                placeholder="Budget"
                value={formData.budget}
                onChangeText={(text) => handleChange('budget', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
              />
              <View style={styles.currencyContainer}>
                <Text style={styles.currencyText}>DHS</Text>
              </View>
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.textarea}
              placeholder="Description"
              value={formData.description}
              onChangeText={(text) => handleChange('description', text)}
              multiline={true}
              blurOnSubmit={true}
              returnKeyType="default"
              numberOfLines={4}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Profile Picture</Text>
            <TouchableOpacity style={styles.profileSelector} onPress={pickImage}>
              <Text style={styles.profileSelectorText}>
                {formData.profilePic ? "Change picture" : "Select picture"}
              </Text>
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
              style={[styles.continueButton, submitting && styles.disabledButton]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.continueButtonText}>Continue</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cancelButton, submitting && styles.disabledButton]}
              onPress={handleCancel}
              disabled={submitting}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginRight: 10,
  },
  mapButton: {
    backgroundColor: '#EFEFEF',
    padding: 15,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    width: 54,
    height: 54,
  },
  coordinatesText: {
    marginTop: 5,
    color: '#666666',
    fontSize: 12,
  },
  errorText: {
    marginTop: 5,
    color: '#FF3B30',
    fontSize: 12,
  },
  selectValue: {
    fontSize: 16,
    color: '#000000',
  },
  selectorContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
  },
  selector: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  selectorIcon: {
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  budgetContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    overflow: 'hidden',
  },
  budgetInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  currencyContainer: {
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyText: {
    fontSize: 16,
    color: '#1F2B50',
    fontWeight: 'bold',
  },
  textarea: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    height: 120,
    textAlignVertical: 'top',
  },
  profileSelector: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  profileSelectorText: {
    color: '#AAAAAA',
    fontSize: 16,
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
    marginBottom: 40, // Add extra margin at bottom for safe area
  },
  continueButton: {
    backgroundColor: '#1F2B50',
    borderRadius: 10,
    padding: 16,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center', // Center activity indicator
    height: 56, // Fixed height for consistent look with activity indicator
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
    height: 56, // Match height of continue button
  },
  cancelButtonText: {
    color: '#1F2B50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.7,
  },
  placeholderText: {
    color: '#AAAAAA',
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
  mapModalContent: {
    width: '90%',
    height: '80%',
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
  mapInstructions: {
    textAlign: 'center',
    marginBottom: 10,
    color: '#666666',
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
  // Map styles
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    height: 400,
    width: '100%',
    borderRadius: 10,
    overflow: 'hidden',
    marginVertical: 10,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  mapConfirmButton: {
    flex: 1,
    backgroundColor: '#1F2B50',
    padding: 12,
    borderRadius: 8,
    marginRight: 5,
    alignItems: 'center',
  },
  mapConfirmButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  mapCancelButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#1F2B50',
    padding: 12,
    borderRadius: 8,
    marginLeft: 5,
    alignItems: 'center',
  },
  mapCancelButtonText: {
    color: '#1F2B50',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default InvestorForm;