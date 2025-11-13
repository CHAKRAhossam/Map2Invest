import axios from 'axios';
import * as FileSystem from 'expo-file-system';

// Define API URL directly for Android emulator (points to host's localhost)
const API_URL = 'http://10.0.2.2:8080';

export const createInvestisseur = async (investisseurData) => {
  try {
    console.log('Creating investor with data:', investisseurData);

    // Step 1: First create the investor record
    // Format the data according to what the backend expects
    const investorPayload = {
      userId: investisseurData.userId,
      name: investisseurData.name,
      phoneNumber: investisseurData.phoneNumber,
      location: investisseurData.location,
      longitude: investisseurData.longitude,
      latitude: investisseurData.latitude,
      typeOfInvestments: investisseurData.typeOfInvestments || investisseurData.type,
      budget: investisseurData.budget,
      description: investisseurData.description
      // Note: profilePicPath is not included here, it will be updated after upload
    };

    console.log('Sending create request to:', `${API_URL}/investisseurs/create`);

    // Create the investor first
    const createResponse = await axios.post(`${API_URL}/investisseurs/create`, investorPayload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Investor created successfully:', createResponse.data);

    // Step 2: If there's a profile picture, upload it in a separate request
    if (investisseurData.profilePic && investisseurData.profilePic.uri) {
      const investorId = createResponse.data.id;

      // Create a FormData object for the file upload
      const formData = new FormData();

      const fileUri = investisseurData.profilePic.uri;
      const fileName = investisseurData.profilePic.name || 'profile_picture.jpg';
      const fileType = investisseurData.profilePic.type || 'image/jpeg';

      // Create file object for FormData
      const file = {
        uri: fileUri,
        name: fileName,
        type: fileType
      };

      formData.append('file', file);

      console.log('Uploading profile picture for investor ID:', investorId);

      // Upload the profile picture
      const uploadResponse = await axios.post(
        `${API_URL}/investisseurs/${investorId}/upload-profile-pic`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('Profile picture uploaded:', uploadResponse.data);

      // Return the updated investor data
      return await getInvestisseurById(investorId);
    }

    return createResponse.data;
  } catch (error) {
    console.error('Error creating investor:', error);
    throw error;
  }
};

// Add other investor-related service functions here
export const getInvestisseurById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/investisseurs/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching investor:', error);
    throw error;
  }
};

export const getAllInvestisseurs = async () => {
  try {
    const response = await axios.get(`${API_URL}/investisseurs`);
    return response.data;
  } catch (error) {
    console.error('Error fetching investors:', error);
    throw error;
  }
};

export const updateInvestisseur = async (id, investisseurData) => {
  try {
    const response = await axios.put(`${API_URL}/investisseurs/${id}`, investisseurData);
    return response.data;
  } catch (error) {
    console.error('Error updating investor:', error);
    throw error;
  }
};

export const deleteInvestisseur = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/investisseurs/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting investor:', error);
    throw error;
  }
};

export const findInvestisseursByType = async (type) => {
  try {
    const response = await axios.get(`${API_URL}/investisseurs/byType?type=${encodeURIComponent(type)}`);
    return response.data;
  } catch (error) {
    console.error('Error finding investors by type:', error);
    throw error;
  }
};

export const findInvestisseursByBudget = async (min, max) => {
  try {
    const response = await axios.get(`${API_URL}/investisseurs/byBudget?min=${min}&max=${max}`);
    return response.data;
  } catch (error) {
    console.error('Error finding investors by budget:', error);
    throw error;
  }
};