import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { CommonActions } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [profileData, setProfileData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: '••••••••',
    name: 'Company XYZ',
    registrationNumber: '123456789',
    phoneNumber: '+212123456789',
    location: '123 Street, City, Country',
    sector: 'Technology',
    description: 'A leading company in the tech industry.',
    profilePicture: 'https://via.placeholder.com/150',
  });

  // Edit mode states
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [editedProfile, setEditedProfile] = useState({ ...profileData });

  // Delete account modal state
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  // Image picker functionality
  const openCamera = async () => {
    // Request permission for camera
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required to take photos.');
      return;
    }
    
    // Open camera
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      // Update profile picture with the selected image
      setProfileData({
        ...profileData,
        profilePicture: result.assets[0].uri,
      });
    }
  };
  
  const openImageLibrary = async () => {
    // Request permission for media library
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Photo library access is required to select images.');
      return;
    }
    
    // Open image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      // Update profile picture with the selected image
      setProfileData({
        ...profileData,
        profilePicture: result.assets[0].uri,
      });
    }
  };

  const handleImageSelection = () => {
    Alert.alert(
      "Change Profile Picture",
      "Choose an option",
      [
        {
          text: "Take Photo",
          onPress: openCamera
        },
        {
          text: "Choose from Gallery",
          onPress: openImageLibrary
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  const handleChange = (field, value) => {
    setEditedProfile({ ...editedProfile, [field]: value });
  };

  const handleSavePersonal = () => {
    setProfileData({ ...profileData,
      firstName: editedProfile.firstName,
      lastName: editedProfile.lastName,
      email: editedProfile.email,
      password: editedProfile.password
    });
    setIsEditingPersonal(false);
    Alert.alert('Profile Updated', 'Your personal information has been successfully updated.');
  };

  const handleSaveCompany = () => {
    setProfileData({ ...profileData,
      name: editedProfile.name,
      registrationNumber: editedProfile.registrationNumber,
      phoneNumber: editedProfile.phoneNumber,
      location: editedProfile.location,
      sector: editedProfile.sector,
      description: editedProfile.description
    });
    setIsEditingCompany(false);
    Alert.alert('Profile Updated', 'Your company information has been successfully updated.');
  };

  const handleCancelPersonal = () => {
    setEditedProfile({ ...profileData });
    setIsEditingPersonal(false);
  };

  const handleCancelCompany = () => {
    setEditedProfile({ ...profileData });
    setIsEditingCompany(false);
  };

  const handleDeleteAccount = () => {
    setDeleteModalVisible(true);
  };

  const confirmDeleteAccount = () => {
    // Here you would add API call to delete the account
    Alert.alert('Account Deleted', 'Your account has been successfully deleted.');
    setDeleteModalVisible(false);
    // Navigate to Login screen
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      })
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              })
            );
          },
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={22} color="#f44336" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileContainer}>
            {/* Profile Picture with Name */}
            <View style={styles.profileHeader}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: profileData.profilePicture }} style={styles.profileImage} />
                <TouchableOpacity 
                  style={styles.editProfilePictureButton}
                  onPress={handleImageSelection}
                >
                  <Ionicons name="camera" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              
              <Text style={styles.fullName}>
                {profileData.firstName} {profileData.lastName}
              </Text>
              <Text style={styles.companyName}>{profileData.name}</Text>
            </View>

            {/* Personal Information Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderContainer}>
                <View style={styles.sectionHeaderLeft}>
                  <Ionicons name="person" size={22} color="#2196F3" style={styles.sectionIcon} />
                  <Text style={styles.sectionHeader}>Personal Information</Text>
                </View>
                {!isEditingPersonal && !isEditingCompany && (
                  <TouchableOpacity 
                    style={styles.sectionEditButton} 
                    onPress={() => {
                      setEditedProfile({ ...profileData });
                      setIsEditingPersonal(true);
                    }}
                  >
                    <Ionicons name="pencil" size={18} color="#2196F3" />
                    <Text style={styles.sectionEditText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Personal Information Fields */}
              {[
                ['First Name', 'firstName', 'person-outline'],
                ['Last Name', 'lastName', 'person-outline'],
                ['Email', 'email', 'mail-outline'],
                ['Password', 'password', 'lock-closed-outline'],
              ].map(([label, key, icon]) => (
                <View style={styles.fieldContainer} key={key}>
                  <View style={styles.labelContainer}>
                    <Ionicons name={icon} size={18} color="#777" style={styles.fieldIcon} />
                    <Text style={styles.label}>{label}</Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input,
                      isEditingPersonal ? styles.editableInput : styles.readOnlyInput
                    ]}
                    value={isEditingPersonal ? editedProfile[key] : profileData[key]}
                    onChangeText={(text) => handleChange(key, text)}
                    editable={isEditingPersonal}
                    secureTextEntry={key === 'password'}
                    placeholderTextColor="#999"
                  />
                </View>
              ))}

              {/* Save/Cancel Buttons for Personal Info */}
              {isEditingPersonal && (
                <View style={styles.buttonContainer}>
                  <TouchableOpacity style={styles.saveButton} onPress={handleSavePersonal}>
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={styles.buttonText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={handleCancelPersonal}>
                    <Ionicons name="close-circle" size={18} color="#fff" />
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Company Information Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionHeaderContainer}>
                <View style={styles.sectionHeaderLeft}>
                  <Ionicons name="business" size={22} color="#4CAF50" style={styles.sectionIcon} />
                  <Text style={styles.sectionHeader}>Company Information</Text>
                </View>
                {!isEditingPersonal && !isEditingCompany && (
                  <TouchableOpacity 
                    style={styles.sectionEditButton} 
                    onPress={() => {
                      setEditedProfile({ ...profileData });
                      setIsEditingCompany(true);
                    }}
                  >
                    <Ionicons name="pencil" size={18} color="#2196F3" />
                    <Text style={styles.sectionEditText}>Edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Company Information Fields */}
              {[
                ['Company Name', 'name', 'business-outline'],
                ['Registration Number', 'registrationNumber', 'document-text-outline'],
                ['Phone Number', 'phoneNumber', 'call-outline'],
                ['Location', 'location', 'location-outline'],
                ['Business Sector', 'sector', 'briefcase-outline'],
              ].map(([label, key, icon]) => (
                <View style={styles.fieldContainer} key={key}>
                  <View style={styles.labelContainer}>
                    <Ionicons name={icon} size={18} color="#777" style={styles.fieldIcon} />
                    <Text style={styles.label}>{label}</Text>
                  </View>
                  <TextInput
                    style={[
                      styles.input,
                      isEditingCompany ? styles.editableInput : styles.readOnlyInput
                    ]}
                    value={isEditingCompany ? editedProfile[key] : profileData[key]}
                    onChangeText={(text) => handleChange(key, text)}
                    editable={isEditingCompany}
                    placeholderTextColor="#999"
                  />
                </View>
              ))}

              {/* Description */}
              <View style={styles.fieldContainer}>
                <View style={styles.labelContainer}>
                  <Ionicons name="information-circle-outline" size={18} color="#777" style={styles.fieldIcon} />
                  <Text style={styles.label}>Description</Text>
                </View>
                <TextInput
                  style={[
                    styles.textarea,
                    isEditingCompany ? styles.editableInput : styles.readOnlyInput
                  ]}
                  value={isEditingCompany ? editedProfile.description : profileData.description}
                  onChangeText={(text) => handleChange('description', text)}
                  editable={isEditingCompany}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor="#999"
                />
              </View>

              {/* Save/Cancel Buttons for Company Info */}
              {isEditingCompany && (
                <View style={styles.buttonContainer}>
                  <TouchableOpacity style={styles.saveButton} onPress={handleSaveCompany}>
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={styles.buttonText}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={handleCancelCompany}>
                    <Ionicons name="close-circle" size={18} color="#fff" />
                    <Text style={styles.buttonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            
            {/* Delete Account Button */}
            <TouchableOpacity 
              style={styles.deleteAccountButton} 
              onPress={handleDeleteAccount}
            >
              <Ionicons name="trash-outline" size={20} color="#fff" />
              <Text style={styles.deleteAccountText}>Delete Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Delete Account Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={32} color="#f44336" />
              <Text style={styles.modalTitle}>Delete Account</Text>
            </View>
            <Text style={styles.modalText}>
              Are you sure you want to delete your account? This action cannot be undone.
            </Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalDeleteButton]}
                onPress={confirmDeleteAccount}
              >
                <Text style={styles.modalDeleteText}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#e6ecf5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  logoutText: {
    color: '#f44336',
    marginLeft: 5,
    fontWeight: '600',
    fontSize: 15,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 25,
    marginTop: 20,
    width: '100%',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#eee',
    borderWidth: 3,
    borderColor: '#fff',
  },
  editProfilePictureButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#2196F3',
    borderRadius: 18,
    padding: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  fullName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 16,
    color: '#666',
  },
  sectionContainer: {
    width: '100%',
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 12,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: 10,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  sectionEditButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  sectionEditText: {
    color: '#2196F3',
    marginLeft: 5,
    fontWeight: '600',
    fontSize: 14,
  },
  fieldContainer: {
    marginBottom: 16,
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  fieldIcon: {
    marginRight: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#555',
  },
  input: {
    height: 46,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  editableInput: {
    borderWidth: 1,
    borderColor: '#2196F3',
    backgroundColor: '#fff',
    color: '#333',
  },
  readOnlyInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
    color: '#555',
  },
  textarea: {
    height: 100,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 2,
  },
  cancelButton: {
    backgroundColor: '#9e9e9e',
    padding: 12,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 2,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f44336',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '70%',
    marginTop: 10,
    marginBottom: 20,
    elevation: 2,
  },
  deleteAccountText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 12,
    color: '#333',
  },
  modalText: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 24,
    color: '#555',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  modalCancelButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  modalDeleteButton: {
    backgroundColor: '#f44336',
  },
  modalCancelText: {
    fontWeight: 'bold',
    color: '#555',
    fontSize: 16,
  },
  modalDeleteText: {
    fontWeight: 'bold',
    color: '#fff',
    fontSize: 16,
  },
});

export default ProfileScreen;