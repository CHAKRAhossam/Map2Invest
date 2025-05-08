import React, { useState } from 'react';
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
  Platform,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CompanyForm = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    registrationNumber: '',
    phoneNumber: '+212',
    location: '',
    sector: '',
    description: '',
    profilePicture: ''
  });
  
  // Modal visibility states
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [sectorModalVisible, setSectorModalVisible] = useState(false);

  // Location and sector options
  const locations = [
    "Casablanca", "Rabat", "Marrakech", "Fès", 
    "Agadir", "Tanger", "Oujda", "Meknès", "El Jadida"
  ];
  
  const sectors = [
    "Technology", "Retail", "Healthcare", "Education", 
    "Finance", "Manufacturing", "Transportation", "Agriculture", "Construction"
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
    if (!formData.location) {
      Alert.alert("Missing Information", "Please enter the company location.");
      return false;
    }
    if (!formData.sector) {
      Alert.alert("Missing Information", "Please select a business sector.");
      return false;
    }
    if (!formData.description) {
      Alert.alert("Missing Information", "Please enter a company description.");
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
      navigation.navigate('CompanySuccess');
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
            placeholder="Full name"
            value={formData.name}
            onChangeText={(text) => handleChange('name', text)}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Company registration number</Text>
          <TextInput
            style={styles.input}
            placeholder="Number"
            value={formData.registrationNumber}
            onChangeText={(text) => handleChange('registrationNumber', text)}
            keyboardType="number-pad"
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
            style={styles.selectInput}
            onPress={() => setLocationModalVisible(true)}
          >
            <Text style={formData.location ? styles.selectValue : styles.selectPlaceholder}>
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

        {/* Business Sector Field */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Business sector</Text>
          <TouchableOpacity 
            style={styles.selectInput} 
            onPress={() => setSectorModalVisible(true)}
          >
            <Text style={formData.sector ? styles.selectValue : styles.selectPlaceholder}>
              {formData.sector || 'Select a sector'}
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
                        handleChange('sector', sector);
                        setSectorModalVisible(false);
                      }}
                    >
                      <Text style={[
                        styles.modalItemText,
                        formData.sector === sector && styles.selectedItemText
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
            placeholder="Enter description"
            placeholderTextColor="#999"
            multiline={true}
            blurOnSubmit={true}
            returnKeyType="default"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>Profile picture</Text>
          <TouchableOpacity style={styles.selectProfileButton} onPress={pickImage}>
            <Text style={styles.selectProfileText}>Select Profile</Text>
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
  selectInput: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    justifyContent: 'center',
    height: 50,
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