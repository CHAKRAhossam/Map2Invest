import axios from 'axios';
import * as FileSystem from 'expo-file-system';

// Define API URL directly for Android emulator (points to host's localhost)
const API_URL = 'http://10.0.2.2:8080';

export const createEntreprise = async (entrepriseData) => {
  try {
    console.log('Creating company with data:', entrepriseData);

    // Step 1: First create the company record
    // Format the data according to what the backend expects
    const entreprisePayload = {
      userId: entrepriseData.userId,
      name: entrepriseData.name,
      registrationNumber: entrepriseData.registrationNumber,
      phoneNumber: entrepriseData.phoneNumber,
      longitude: entrepriseData.longitude,
      latitude: entrepriseData.latitude,
      businessSector: entrepriseData.businessSector,
      description: entrepriseData.description
      // Note: profilePicPath is not included here, it will be updated after upload
    };

    console.log('Sending create request to:', `${API_URL}/entreprises/create`);

    // Create the company first
    const createResponse = await axios.post(`${API_URL}/entreprises/create`, entreprisePayload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Company created successfully:', createResponse.data);

    // Step 2: If there's a profile picture, upload it in a separate request
    if (entrepriseData.profilePic && entrepriseData.profilePic.uri) {
      const entrepriseId = createResponse.data.id;

      // Create a FormData object for the file upload
      const formData = new FormData();

      const fileUri = entrepriseData.profilePic.uri;
      const fileName = entrepriseData.profilePic.name || 'profile_picture.jpg';
      const fileType = entrepriseData.profilePic.type || 'image/jpeg';

      // Create file object for FormData
      const file = {
        uri: fileUri,
        name: fileName,
        type: fileType
      };

      formData.append('file', file);

      console.log('Uploading profile picture for company ID:', entrepriseId);

      // Upload the profile picture
      const uploadResponse = await axios.post(
        `${API_URL}/entreprises/${entrepriseId}/upload-profile-pic`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('Profile picture uploaded:', uploadResponse.data);

      // Return the updated company data
      return await getEntrepriseById(entrepriseId);
    }

    return createResponse.data;
  } catch (error) {
    console.error('Error creating company:', error);
    throw error;
  }
};

// Add other company-related service functions here
export const getEntrepriseById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/entreprises/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching company:', error);
    throw error;
  }
};

export const getAllEntreprises = async () => {
  try {
    const response = await axios.get(`${API_URL}/entreprises`);
    return response.data;
  } catch (error) {
    console.error('Error fetching companies:', error);
    throw error;
  }
};

export const updateEntreprise = async (id, entrepriseData) => {
  try {
    const response = await axios.put(`${API_URL}/entreprises/${id}`, entrepriseData);
    return response.data;
  } catch (error) {
    console.error('Error updating company:', error);
    throw error;
  }
};

export const deleteEntreprise = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/entreprises/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting company:', error);
    throw error;
  }
};

export const findEntreprisesByBusinessSector = async (sector) => {
  try {
    const response = await axios.get(`${API_URL}/entreprises/bySector?sector=${encodeURIComponent(sector)}`);
    return response.data;
  } catch (error) {
    console.error('Error finding companies by sector:', error);
    throw error;
  }
};