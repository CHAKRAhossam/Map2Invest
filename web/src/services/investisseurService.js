import axios from 'axios';

const API_URL = 'http://localhost:8080/investisseurs';

// Create a new investor
export const createInvestisseur = async (investorData) => {
  console.log('Creating investor with data:', investorData);
  try {
    // For file uploads, we need to convert the data to JSON and send the file separately
    // Extract the file
    const profilePic = investorData.profilePic;
    
    // Create a JSON data object without the file
    const jsonData = {};
    Object.keys(investorData).forEach(key => {
      if (key !== 'profilePic') {
        jsonData[key] = investorData[key];
      }
    });

    // Send as JSON data since the backend is expecting @RequestBody
    console.log('Sending request to:', `${API_URL}/create`);
    const response = await axios.post(`${API_URL}/create`, jsonData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // If the request succeeded and we have a profile pic, upload it separately
    if (response.data && profilePic && response.data.id) {
      await uploadProfilePicture(response.data.id, profilePic);
    }
    
    console.log('Investor created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating investor:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Upload profile picture separately
export const uploadProfilePicture = async (investorId, file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    // Make sure to create this endpoint on your backend
    await axios.post(`${API_URL}/${investorId}/upload-profile-pic`, formData);
    console.log('Profile picture uploaded successfully');
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    throw error;
  }
};

// Get investor by ID
export const getInvestisseurById = async (id) => {
  console.log(`Fetching investor with ID: ${id}`);
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    console.log(`Investor ${id} fetched successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`Error fetching investor ${id}:`, error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Update investor
export const updateInvestisseur = async (id, investorData) => {
  console.log(`Updating investor ${id} with data:`, investorData);
  try {
    // Check if we have file data to handle
    if (investorData.profilePic instanceof File) {
      // Extract the file
      const profilePic = investorData.profilePic;
      
      // Create data object without the file
      const jsonData = {};
      Object.keys(investorData).forEach(key => {
        if (key !== 'profilePic') {
          jsonData[key] = investorData[key];
        }
      });
      
      // Update investor data
      const response = await axios.put(`${API_URL}/${id}`, jsonData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // Upload profile picture separately
      await uploadProfilePicture(id, profilePic);
      
      console.log(`Investor ${id} updated successfully:`, response.data);
      return response.data;
    } else {
      // If no file is being sent, use JSON
      const response = await axios.put(`${API_URL}/${id}`, investorData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log(`Investor ${id} updated successfully:`, response.data);
      return response.data;
    }
  } catch (error) {
    console.error('Error updating investor:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Delete investor
export const deleteInvestisseur = async (id) => {
  console.log(`Deleting investor with ID: ${id}`);
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    console.log(`Investor ${id} deleted successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`Error deleting investor ${id}:`, error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Find investors by type
export const findInvestisseursByType = async (type) => {
  console.log(`Finding investors with type: ${type}`);
  try {
    const response = await axios.get(`${API_URL}/byType?type=${type}`);
    console.log(`Found ${response.data.length} investors with type ${type}`);
    return response.data;
  } catch (error) {
    console.error('Error finding investors by type:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Find investors by budget range
export const findInvestisseursByBudget = async (min, max) => {
  console.log(`Finding investors with budget between ${min} and ${max}`);
  try {
    const response = await axios.get(`${API_URL}/byBudget?min=${min}&max=${max}`);
    console.log(`Found ${response.data.length} investors with budget between ${min} and ${max}`);
    return response.data;
  } catch (error) {
    console.error('Error finding investors by budget:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};