// InvestorOfferModal.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Keyboard,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/AuthContext';
import { createDemande } from '../../services/DemandeService';
import { getEntrepriseById } from '../../services/EntrepriseService'; // Import the service for fetching company details

const InvestorOfferModal = ({ navigation, route }) => {
  // Safely destructure route.params with a fallback to an empty object
  const { offer, isEditing } = route?.params || {};
  const entreprise = offer?.companyDetails || {};
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completeEntreprise, setCompleteEntreprise] = useState(entreprise); // Store complete company data
  const { user } = useAuth(); // Get the current logged-in user

  // Fetch complete company data if needed when component mounts
  useEffect(() => {
    const fetchCompleteEntrepriseData = async () => {
      if (entreprise && entreprise.id && (!entreprise.user || !entreprise.user.id)) {
        try {
          const fetchedEntreprise = await getEntrepriseById(entreprise.id);
          if (fetchedEntreprise) {
            setCompleteEntreprise(fetchedEntreprise);
          }
        } catch (error) {
          console.error('Failed to fetch complete company data:', error);
        }
      }
    };

    fetchCompleteEntrepriseData();
  }, [entreprise]);

  // Set initial message if editing an existing offer
  useEffect(() => {
    if (entreprise && entreprise.description) {
      setMessage(entreprise.description);
    } else {
      setMessage('');
    }
  }, [entreprise]);

  const handleClose = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter an investment proposal message');
      return;
    }

    if (!user || !user.id) {
      Alert.alert('Error', 'You must be logged in to submit an offer');
      return;
    }

    // Use completeEntreprise which should have been fetched completely
    const targetEntreprise = completeEntreprise || entreprise;

    // Check for userId directly if user object is missing
    const destinataireId = targetEntreprise?.user?.id || targetEntreprise?.userId;

    if (!destinataireId) {
      Alert.alert('Error', 'Could not determine the recipient of this proposal. Please try again later.');
      console.error('Missing destination user ID:', targetEntreprise);
      return;
    }

    try {
      setIsSubmitting(true);

      // Prepare the data to send to the backend
      const demandeData = {
        expediteurId: user.id,
        destinataireId: destinataireId,
        message: message.trim()
      };

      // Log the data being submitted
      console.log('Submitting demand with data:', demandeData);

      // Send the demand to the backend
      const result = await createDemande(demandeData);

      // First go back to close the modal
      navigation.goBack();

      // Then dispatch an event to update the dashboard with the new data
      setTimeout(() => {
        if (navigation.getParent()) {
          // Set params on the parent navigator to ensure data is passed correctly
          navigation.getParent().setParams({
            newDemande: result,
            success: true,
            message: 'Your investment proposal has been sent successfully!'
          });
        }
      }, 300);
    } catch (error) {
      console.error('Error submitting demand:', error);
      Alert.alert(
        'Error',
        'Failed to submit your investment proposal. Please try again later.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Use the most complete version of the company data
  const displayEntreprise = completeEntreprise || entreprise || {};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f6f9f6" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleClose}>
          <Ionicons name="arrow-back" size={24} color="#34C759" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Investment Proposal' : 'Submit Investment Proposal'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Company Info Card */}
        {displayEntreprise && (
          <View style={styles.companyCard}>
            <View style={styles.companyHeader}>
              <View style={styles.logoPlaceholder}>
                <Text style={styles.logoText}>{displayEntreprise.name?.charAt(0) || '?'}</Text>
              </View>
              <View>
                <Text style={styles.companyName}>{displayEntreprise.name || 'Company'}</Text>
                <Text style={styles.companySector}>
                  {displayEntreprise.secteur || displayEntreprise.businessSector || ''}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Display sender info (current user) */}
            <View style={styles.offerInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>From:</Text>
                <Text style={styles.infoValue}>{user?.investisseur?.name || user?.username || 'You'}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>To:</Text>
                <Text style={styles.infoValue}>{displayEntreprise?.name || 'Selected Company'}</Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date:</Text>
                <Text style={styles.infoValue}>{new Date().toLocaleDateString()}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Message Input */}
        <View style={styles.descriptionSection}>
          <Text style={styles.descriptionLabel}>Investment Proposal:</Text>
          <TextInput
            style={styles.descriptionInput}
            multiline={true}
            numberOfLines={10}
            value={message}
            onChangeText={setMessage}
            placeholder="Enter your investment proposal details here..."
            placeholderTextColor="#999"
            blurOnSubmit={true}
            onSubmitEditing={() => Keyboard.dismiss()}
            editable={!isSubmitting}
          />
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={handleClose}
          disabled={isSubmitting}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.submitButton,
            (!message.trim() || isSubmitting) ? styles.disabledButton : null
          ]}
          onPress={handleSubmit}
          disabled={!message.trim() || isSubmitting}
        >
          <Text style={styles.submitText}>
            {isSubmitting ? 'Sending...' : (isEditing ? 'Update Proposal' : 'Send Proposal')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default InvestorOfferModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
    backgroundColor: '#ffffff',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  companyCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  logoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e8f6e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#34C759',
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  companySector: {
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#e8e8e8',
  },
  offerInfo: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#666',
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  badgeAccepted: {
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  badgeRejected: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  badgePending: {
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusAccepted: {
    color: '#34C759',
  },
  statusRejected: {
    color: '#FF3B30',
  },
  statusPending: {
    color: '#FF9500',
  },
  descriptionSection: {
    marginBottom: 20,
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#fff',
    minHeight: 180,
    textAlignVertical: 'top',
    color: '#333',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#34C759',
  },
  disabledButton: {
    backgroundColor: '#9bdfb3',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});