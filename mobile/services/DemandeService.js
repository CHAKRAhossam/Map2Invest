import axios from 'axios';

// Define API URL directly for Android emulator (points to host's localhost)
const API_URL = 'http://10.0.2.2:8080/api/demandes';

// Define proper status enum values that match the server-side Java enum
export const STATUS = {
  PENDING: 'EN_ATTENTE',
  ACCEPTED: 'ACCEPTEE',
  REJECTED: 'REFUSEE'
};

export const createDemande = async (demandeData) => {
  try {
    console.log('Creating demande with data:', demandeData);

    const response = await axios.post(`${API_URL}`, demandeData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Demande created successfully:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating demande:', error);
    throw error;
  }
};

export const getDemandeById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching demande:', error);
    throw error;
  }
};

export const getAllDemandes = async () => {
  try {
    const response = await axios.get(`${API_URL}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching all demandes:', error);
    throw error;
  }
};

export const getDemandesByExpediteur = async (expediteurId) => {
  try {
    const response = await axios.get(`${API_URL}/expediteur/${expediteurId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching demandes by expediteur:', error);
    throw error;
  }
};

export const getDemandesByDestinataire = async (destinataireId) => {
  try {
    const response = await axios.get(`${API_URL}/destinataire/${destinataireId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching demandes by destinataire:', error);
    throw error;
  }
};

export const updateDemande = async (id, updateData) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, updateData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error updating demande:', error);
    throw error;
  }
};

export const updateDemandeStatut = async (id, statut) => {
  try {
    console.log(`Updating demande ${id} status to: ${statut}`);
    const response = await axios.patch(`${API_URL}/${id}/statut?statut=${statut}`, {}, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('Status update response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error updating demande status:', error);
    throw error;
  }
};

export const deleteDemande = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting demande:', error);
    throw error;
  }
};

export const getExpediteurDetails = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/expediteur/${userId}/details`);
    return response.data;
  } catch (error) {
    console.error('Error fetching expediteur details:', error);
    throw error;
  }
};

export const getDestinataireDetails = async (userId) => {
  try {
    const response = await axios.get(`${API_URL}/destinataire/${userId}/details`);
    return response.data;
  } catch (error) {
    console.error('Error fetching destinataire details:', error);
    throw error;
  }
};