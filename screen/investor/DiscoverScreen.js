import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useAuth } from '../../services/AuthContext';
import {
  getDemandesByDestinataire,
  updateDemandeStatut,
  getExpediteurDetails,
  STATUS
} from '../../services/DemandeService';

// Card component for each demande/company request
const DemandeCard = ({ item, onAction, onViewProfile }) => {
  // Helper function to safely render initials
  const renderInitials = () => {
    // First try to get initials from expediteurName
    if (item.expediteurName) {
      return item.expediteurName.charAt(0);
    }

    // Then try enterprise name
    if (item.expediteur?.entrepriseDetails?.nomEntreprise) {
      return item.expediteur.entrepriseDetails.nomEntreprise.charAt(0);
    }

    // Try first and last name
    if (item.expediteur?.firstName && item.expediteur?.lastName) {
      return item.expediteur.firstName.charAt(0);
    }

    // Try expediteur.name
    if (item.expediteur?.name) {
      return item.expediteur.name.charAt(0);
    }

    return '?';
  };

  // Helper function to get expediteur name
  const getExpediteurName = () => {
    // First check if expediteurName is directly available
    if (item.expediteurName) {
      return item.expediteurName;
    }

    // Then check if expediteur details have name
    if (item.expediteur?.name) {
      return item.expediteur.name;
    }

    // Check for enterprise details structure
    if (item.expediteur?.entrepriseDetails?.nomEntreprise) {
      return item.expediteur.entrepriseDetails.nomEntreprise;
    }

    // Check for firstName and lastName fields
    if (item.expediteur?.firstName && item.expediteur?.lastName) {
      return `${item.expediteur.firstName} ${item.expediteur.lastName}`;
    }

    // Fallback to ID if necessary
    return item.expediteurId ? `Company ID: ${item.expediteurId}` : 'Unknown Company';
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>{renderInitials()}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{getExpediteurName()}</Text>
          <Text style={styles.sectorBadge}>
            {item.type || 'Standard Request'}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        {item.expediteur?.entrepriseDetails?.sectorActivite && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sector</Text>
            <Text style={styles.infoValue}>{item.expediteur.entrepriseDetails.sectorActivite}</Text>
          </View>
        )}

        {item.expediteur?.entrepriseDetails?.location && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{item.expediteur.entrepriseDetails.location}</Text>
          </View>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Date</Text>
          <Text style={styles.infoValue}>
            {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Date unavailable'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Message</Text>
          <Text style={styles.infoValue}>
            {item.message || item.description || 'No description provided'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Request Status</Text>
          <Text style={[
            styles.statusBadge,
            item.statut === STATUS.ACCEPTED ? styles.statusAccepted :
            item.statut === STATUS.REJECTED ? styles.statusRejected :
            styles.statusPending
          ]}>
            {item.statut === STATUS.ACCEPTED ? 'Accepted' :
             item.statut === STATUS.REJECTED ? 'Rejected' :
             'Pending'}
          </Text>
        </View>
      </View>

      {item.statut === STATUS.PENDING && (
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.denyButton]}
            onPress={() => onAction('Deny', item)}
          >
            <Text style={styles.denyButtonText}>Deny</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => onAction('Accept', item)}
          >
            <Text style={styles.actionButtonText}>Accept</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.viewProfileButton]}
            onPress={() => onViewProfile(item)}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.statut !== STATUS.PENDING && (
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.viewProfileButton, { flex: 1 }]}
            onPress={() => onViewProfile(item)}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const DiscoverScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch demandes when component mounts
  useEffect(() => {
    fetchDemandes();
  }, []);

  const fetchDemandes = async () => {
    if (!user || !user.id) {
      setError('User not authenticated');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching demandes for user ID:', user.id);

      // Fetch demandes where the current user is the recipient
      const response = await getDemandesByDestinataire(user.id);
      console.log('Received demandes data:', JSON.stringify(response, null, 2));

      // Enhance demandes with expediteur details
      const enhancedDemandes = await Promise.all(response.map(async (demande) => {
        // First check if we already have sufficient information (expediteurName)
        if (demande.expediteurName) {
          console.log(`Already have name for expediteur: ${demande.expediteurName}`);
          return demande;
        }

        // If expediteurId exists but details are incomplete, fetch them
        if (demande.expediteurId) {
          try {
            console.log('Fetching details for expediteur ID:', demande.expediteurId);
            const expediteurDetails = await getExpediteurDetails(demande.expediteurId);
            console.log('Expediteur details:', expediteurDetails);

            // Enhance the demande with the expediteur details
            return {
              ...demande,
              expediteur: expediteurDetails || demande.expediteur || { id: demande.expediteurId }
            };
          } catch (detailsErr) {
            console.error('Error fetching expediteur details:', detailsErr);
            // Return original demande if details fetch fails
            return demande;
          }
        }
        return demande;
      }));

      console.log('Enhanced demandes:', enhancedDemandes.length);
      setDemandes(enhancedDemandes);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch demandes:', err);
      setError('Failed to load requests. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDemandes();
    setRefreshing(false);
  };

  const handleAction = async (action, demande) => {
    try {
      const newStatus = action === 'Accept' ? STATUS.ACCEPTED : STATUS.REJECTED;

      // Update demande status
      await updateDemandeStatut(demande.id, newStatus);

      // Update local state
      setDemandes(demandes.map(item =>
        item.id === demande.id ? { ...item, statut: newStatus } : item
      ));

      // Show success message
      const companyName = demande.expediteurName ||
                          demande.expediteur?.entrepriseDetails?.nomEntreprise ||
                          'the company';

      setModalMessage(`You ${action.toLowerCase()}ed the request from ${companyName}`);
      setModalVisible(true);
    } catch (error) {
      console.error(`Error ${action.toLowerCase()}ing demande:`, error);
      setModalMessage(`Failed to ${action.toLowerCase()} the request. Please try again.`);
      setModalVisible(true);
    }
  };

  const handleViewProfile = (item) => {
    // Navigate to company profile screen
    if (item.expediteurId) {
      navigation.navigate('CompanyProfile', { companyId: item.expediteurId });
    } else {
      setModalMessage('Unable to view profile. Company details not available.');
      setModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#e6ecf5" />

      <View style={styles.header}>
        <Text style={styles.title}>Company Requests</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={refreshing}
        >
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Review company connection requests</Text>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading requests...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchDemandes}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : demandes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No company requests found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.container}>
          {demandes.map((item) => (
            <DemandeCard
              key={item.id}
              item={item}
              onAction={handleAction}
              onViewProfile={handleViewProfile}
            />
          ))}
        </ScrollView>
      )}

      {/* Feedback Modal */}
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <Text style={styles.modalIcon}>✓</Text>
            </View>
            <Text style={styles.modalTitle}>Action Completed</Text>
            <Text style={styles.modalMessage}>{modalMessage}</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DiscoverScreen;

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
    paddingTop: 15,
    paddingBottom: 5,
    backgroundColor: '#e6ecf5',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1a2a4a',
  },
  refreshButton: {
    padding: 8,
    backgroundColor: '#e6ecf5',
    borderRadius: 18,
  },
  refreshText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    color: '#627187',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#e6ecf5',
  },
  container: {
    padding: 16,
    paddingBottom: 80, // Space for nav bar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#627187',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginBottom: 15,
    color: '#d90429',
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#627187',
  },

  // Card Styles
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f2f5',
  },
  logoPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#476282',
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2a4a',
    marginBottom: 4,
  },
  sectorBadge: {
    fontSize: 12,
    color: '#4682b4',
    backgroundColor: '#e6f0f8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },

  // Card Content
  cardContent: {
    padding: 16,
  },
  infoRow: {
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 12,
    color: '#7e8ca0',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: '#3a4a5a',
    lineHeight: 20,
  },
  statusBadge: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
    fontWeight: '500',
  },
  statusPending: {
    color: '#f59e0b',
    backgroundColor: '#fef3c7',
  },
  statusAccepted: {
    color: '#10b981',
    backgroundColor: '#d1fae5',
  },
  statusRejected: {
    color: '#ef4444',
    backgroundColor: '#fee2e2',
  },

  // Card Actions
  cardActions: {
    padding: 16,
    paddingTop: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 3,
  },
  viewProfileButton: {
    backgroundColor: '#007AFF',
  },
  viewProfileText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  denyButton: {
    backgroundColor: '#ff4040',
  },
  denyButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#fff',
  },
  acceptButton: {
    backgroundColor: '#32CD32',
  },
  actionButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#fff',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 5,
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#32CD32',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    color: '#fff',
    fontSize: 30,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a2a4a',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 24,
    color: '#627187',
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: '#1f3266',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});