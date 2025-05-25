// CompanyOfferModal.js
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
  BackHandler,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../services/AuthContext';
import { createDemande, STATUS } from '../../services/DemandeService';


const CompanyOfferModal = ({ navigation, route }) => {
  // Safely destructure route.params with a fallback to an empty object
  const { offer, isEditing } = route?.params || {};
  const [description, setDescription] = useState('');
  const [isModified, setIsModified] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user } = useAuth();

// Debug user auth state
useEffect(() => {
  console.log('Current user auth state:', user);
}, [user]);


  // Set initial description if editing an existing offer
  useEffect(() => {
    if (offer && offer.description) {
      setDescription(offer.description);
    } else {
      setDescription('');
    }
  }, [offer]);

  // Track if description has been modified
  const handleDescriptionChange = (text) => {
    setDescription(text);
    if (text !== (offer?.description || '')) {
      setIsModified(true);
    } else {
      setIsModified(false);
    }
  };

  // Handle back button press on Android using the correct subscription pattern
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (isModified) {
          confirmClose();
          return true; // Prevent default back behavior
        }
        handleClose();
        return true; // Prevent default back behavior
      };

      // Use the subscription pattern
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      // Return clean-up function that uses .remove() instead of removeEventListener
      return () => subscription.remove();
    }, [isModified])
  );

  const confirmClose = () => {
    Alert.alert(
      "Unsaved Changes",
      "You have unsaved changes. Are you sure you want to discard them?",
      [
        {
          text: "Continue Editing",
          style: "cancel"
        },
        {
          text: "Discard Changes",
          style: "destructive",
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const handleClose = () => {
    if (isModified) {
      confirmClose();
    } else {
      navigation.goBack();
    }
  };

const handleSubmit = async () => {
  if (!description.trim()) {
    return;
  }

  // Log authentication state for debugging
  console.log('Submit pressed - Auth state:', user);

  // Check if user exists at all first
  if (!user) {
    Alert.alert(
      "Authentication Error",
      "User information is not available. Please log in and try again.",
      [{ text: "OK" }]
    );
    return;
  }

  // Check specific user properties - log what's available
  console.log('User properties available:', Object.keys(user));

  // Try different possible ID field names
  const userId = user.userId || user.id || user._id || user.user_id;

  if (!userId) {
    Alert.alert(
      "User ID Error",
      "User ID is not available. Please log out and log in again.",
      [{ text: "OK" }]
    );
    return;
  }

  // Check if offer has investor details
  if (!offer || !offer.investorDetails || !offer.investorDetails.id) {
    Alert.alert(
      "Error",
      "Invalid investor information. Please try again.",
      [{ text: "OK" }]
    );
    return;
  }

  setIsSubmitting(true);

  try {
    // Create demande data
    const demandeData = {
      expediteurId: userId, // Use the found user ID
      destinataireId: offer.investorDetails.id, // Investor's ID from the offer
      statut: STATUS.PENDING, // Using the enum from DemandeService
      message: description,
      dateEnvoi: new Date().toISOString(),
    };

    console.log('Creating demande with data:', demandeData);

    // Create the demande
    const createdDemande = await createDemande(demandeData);
    console.log('Demande created successfully:', createdDemande);

    // First go back to close the modal
    navigation.goBack();

    // Show success message or navigate as needed
    setTimeout(() => {
      if (navigation.getParent()) {
        navigation.getParent().navigate('CompanyDashboard', {
          showSuccess: true,
          successMessage: 'Demande sent successfully!'
        });
      }
    }, 300);
  } catch (error) {
    console.error('Error creating demande:', error);

    // Show a more detailed error message if available
    const errorMessage = error.response?.data?.message ||
                         error.message ||
                         'Failed to send demande. Please try again.';

    Alert.alert(
      "Error",
      errorMessage,
      [{ text: "OK" }]
    );
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1f3266" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleClose}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Offer' : 'Create New Offer'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Investor Info Card */}
        {offer && (
          <View style={styles.investorCard}>
            <View style={styles.investorHeader}>
              <View style={styles.logoPlaceholder}>
                <Text style={styles.logoText}>{offer.name?.charAt(0) || '?'}</Text>
              </View>
              <View>
                <Text style={styles.investorName}>{offer.name || 'Investor'}</Text>
                {offer.investorDetails?.sector && (
                  <Text style={styles.investorType}>{offer.investorDetails.sector}</Text>
                )}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.offerInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status:</Text>
                <View style={[
                  styles.statusBadge,
                  offer.status === 'Accepted' ? styles.badgeAccepted :
                  offer.status === 'Rejected' ? styles.badgeRejected :
                  styles.badgePending
                ]}>
                  <Text style={[
                    styles.statusText,
                    offer.status === 'Accepted' ? styles.statusAccepted :
                    offer.status === 'Rejected' ? styles.statusRejected :
                    styles.statusPending
                  ]}>
                    {offer.status || 'Pending'}
                  </Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date:</Text>
                <Text style={styles.infoValue}>{offer.date || 'N/A'}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Description Input */}
        <View style={styles.descriptionSection}>
          <Text style={styles.descriptionLabel}>Offer Description:</Text>
          <TextInput
            style={styles.descriptionInput}
            multiline={true}
            numberOfLines={10}
            value={description}
            onChangeText={handleDescriptionChange}
            placeholder="Enter your proposal details here..."
            placeholderTextColor="#999"
            blurOnSubmit={true}
            onSubmitEditing={() => Keyboard.dismiss()}
            editable={!isSubmitting}
          />
          {isModified && (
            <Text style={styles.modifiedIndicator}>
              <Ionicons name="pencil" size={12} color="#007AFF" /> Modified
            </Text>
          )}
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
            !description.trim() || (!isModified && isEditing) || isSubmitting ? styles.disabledButton : null
          ]}
          onPress={handleSubmit}
          disabled={!description.trim() || (!isModified && isEditing) || isSubmitting}
        >
          <Text style={styles.submitText}>
            {isSubmitting ? 'Submitting...' : isEditing ? 'Update Offer' : 'Submit Offer'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CompanyOfferModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: '#1f3266',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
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
  investorCard: {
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
  investorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  logoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e6ecf9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f3266',
  },
  investorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  investorType: {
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
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.3)',
  },
  badgeRejected: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(231, 76, 60, 0.3)',
  },
  badgePending: {
    backgroundColor: 'rgba(241, 196, 15, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(241, 196, 15, 0.3)',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusAccepted: {
    color: '#2ecc71',
  },
  statusRejected: {
    color: '#e74c3c',
  },
  statusPending: {
    color: '#f1c40f',
  },
  descriptionSection: {
    marginBottom: 20,
    position: 'relative',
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
  modifiedIndicator: {
    fontSize: 12,
    color: '#007AFF',
    alignSelf: 'flex-end',
    marginTop: 6,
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
    backgroundColor: '#007AFF',
  },
  disabledButton: {
    backgroundColor: '#9db4d4',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});