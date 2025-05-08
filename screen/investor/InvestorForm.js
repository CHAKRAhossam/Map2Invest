import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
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
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const InvestorForm = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '+212',
    location: '',
    investorType: '',
    budget: '',
    description: '',
    profilePicture: ''
  });

  // Modal visibility states
  const [investorTypeModalVisible, setInvestorTypeModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false); // Added missing state
  const [mapModalVisible, setMapModalVisible] = useState(false);

  // Locations array (was missing)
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

  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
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
      quality: 1,
    });

    if (!result.canceled) {
      setFormData({ ...formData, profilePicture: result.assets[0].uri });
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
    if (!formData.profilePicture) {
      Alert.alert("Missing Information", "Please select a profile picture.");
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (isFormValid()) {
      navigation.navigate('InvestorSuccess');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  // Simulate location selection
  const handleLocationSelect = () => {
    // In a real app, you would integrate with a map service
    // For this example, we'll just set a sample location
    handleChange('location', 'Casablanca, Morocco');
    setMapModalVisible(false);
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
            <TouchableOpacity 
              style={styles.selectInput || styles.input}
              onPress={() => setLocationModalVisible(true)}
            >
              <Text style={formData.location ? styles.selectValue : styles.placeholderText}>
                {formData.location || 'Select a city'}
              </Text>
            </TouchableOpacity>
            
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
                onChangeText={(text) => handleChange('budget', text)}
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
                Select picture
              </Text>
            </TouchableOpacity>
            {formData.profilePicture && (
              <Image
                source={{ uri: formData.profilePicture }}
                style={styles.previewImage}
              />
            )}
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.continueButton}
              onPress={handleSubmit}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={handleCancel}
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
  selectInput: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  selectValue: {
    fontSize: 16,
    color: '#000000',
  },
  locationInputContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
  },
  locationInput: {
    flex: 1,
    padding: 15,
    fontSize: 16,
  },
  locationIcon: {
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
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
  mapPlaceholder: {
    height: 200,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  selectLocationButton: {
    padding: 12,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  selectLocationButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default InvestorForm;