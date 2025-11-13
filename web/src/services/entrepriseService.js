import axios from 'axios';

const API_URL = 'http://localhost:8080/entreprises';

// Create a new company
export const createEntreprise = async (entrepriseData) => {
  console.log('Creating company with data:', entrepriseData);
  try {
    // Extract the file
    const profilePic = entrepriseData.profilePic;
    
    // Create a JSON data object without the file
    const jsonData = {};
    Object.keys(entrepriseData).forEach(key => {
      if (key !== 'profilePic') {
        jsonData[key] = entrepriseData[key];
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
    
    console.log('Company created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating company:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Upload profile picture separately
export const uploadProfilePicture = async (entrepriseId, file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    await axios.post(`${API_URL}/${entrepriseId}/upload-profile-pic`, formData);
    console.log('Profile picture uploaded successfully');
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    throw error;
  }
};

// Get all companies
export const getAllEntreprises = async () => {
  console.log('Fetching all companies');
  try {
    const response = await axios.get(API_URL);
    console.log('Companies fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching companies:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Get company by ID
export const getEntrepriseById = async (id) => {
  console.log(`Fetching company with ID: ${id}`);
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    console.log(`Company ${id} fetched successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`Error fetching company ${id}:`, error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Update company
export const updateEntreprise = async (id, entrepriseData) => {
  console.log(`Updating company ${id} with data:`, entrepriseData);
  try {
    // Check if we have file data to handle
    if (entrepriseData.profilePic instanceof File) {
      // Extract the file
      const profilePic = entrepriseData.profilePic;
      
      // Create data object without the file
      const jsonData = {};
      Object.keys(entrepriseData).forEach(key => {
        if (key !== 'profilePic') {
          jsonData[key] = entrepriseData[key];
        }
      });
      
      // Update company data
      const response = await axios.put(`${API_URL}/${id}`, jsonData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // Upload profile picture separately
      await uploadProfilePicture(id, profilePic);
      
      console.log(`Company ${id} updated successfully:`, response.data);
      return response.data;
    } else {
      // If no file is being sent, use JSON
      const response = await axios.put(`${API_URL}/${id}`, entrepriseData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log(`Company ${id} updated successfully:`, response.data);
      return response.data;
    }
  } catch (error) {
    console.error('Error updating company:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Delete company
export const deleteEntreprise = async (id) => {
  console.log(`Deleting company with ID: ${id}`);
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    console.log(`Company ${id} deleted successfully:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`Error deleting company ${id}:`, error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Find companies by business sector
export const findEntreprisesBySector = async (sector) => {
  console.log(`Finding companies with business sector: ${sector}`);
  try {
    const response = await axios.get(`${API_URL}/bySector?sector=${sector}`);
    console.log(`Found ${response.data.length} companies in sector ${sector}`);
    return response.data;
  } catch (error) {
    console.error('Error finding companies by sector:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};