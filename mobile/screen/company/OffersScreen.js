// DynamicDemandsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../services/AuthContext';
import {
  getDemandesByExpediteur,
  STATUS,
} from '../../services/DemandeService';

const { width } = Dimensions.get('window');

const DynamicDemandsScreen = ({ route }) => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [demands, setDemands] = useState([]);
  const [selectedTab, setSelectedTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Map backend statuses to UI-friendly formats
  const statusMapping = {
    [STATUS.PENDING]: 'Pending',
    [STATUS.ACCEPTED]: 'Accepted',
    [STATUS.REJECTED]: 'Rejected'
  };

  // Load demands sent by the current user
  const loadDemands = async () => {
    try {
      setLoading(true);
      setError(null);
      let fetchedDemands = [];

      if (!user || !user.id) {
        console.error('User not authenticated or missing ID');
        setError('Authentication required');
        return;
      }

      // Only fetch demands sent by the current user
      fetchedDemands = await getDemandesByExpediteur(user.id);

      // Format the demands for display
      const formattedDemands = fetchedDemands.map(demand => ({
        id: demand.id,
        name: demand.destinataireName || 'Unknown Investor', // Show investor name
        date: new Date(demand.dateCreation).toLocaleString(),
        status: statusMapping[demand.statut] || 'Unknown',
        description: demand.message,
        // Store original backend status for API calls
        backendStatus: demand.statut,
        // Store both IDs for reference
        expediteurId: demand.expediteurId,
        destinataireId: demand.destinataireId
      }));

      setDemands(formattedDemands);
    } catch (err) {
      console.error('Error loading demands:', err);
      setError('Failed to load demands. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Load demands on initial render and when route params change
  useEffect(() => {
    loadDemands();
  }, [user?.id]);

  // Check for updates coming back from the CompanyOfferModal
  useEffect(() => {
    if (route.params?.updatedDemand) {
      const { updatedDemand } = route.params;

      // Update the demands list with the edited demand
      setDemands(currentDemands =>
        currentDemands.map(demand =>
          demand.id === updatedDemand.id ? updatedDemand : demand
        )
      );

      // Clear the params to prevent repeated updates
      navigation.setParams({ updatedDemand: null });
    }
  }, [route.params?.updatedDemand]);

  // Refresh demands list when coming back to this screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadDemands();
    });

    return unsubscribe;
  }, [navigation]);

  // Filtered demands based on selected tab
  const filteredDemands = selectedTab === 'all'
    ? demands
    : demands.filter(demand => demand.status.toLowerCase() === selectedTab.toLowerCase());

  // Handle status updates for demands
  const handleUpdateStatus = async (demand, newStatus) => {
    try {
      setLoading(true);

      // Map UI status to backend enum value
      const backendStatus = Object.keys(statusMapping).find(
        key => statusMapping[key] === newStatus
      );

      if (!backendStatus) {
        throw new Error(`Invalid status: ${newStatus}`);
      }

      // Call API to update status
      await updateDemandeStatut(demand.id, backendStatus);

      // Update local state
      setDemands(currentDemands =>
        currentDemands.map(item =>
          item.id === demand.id
            ? { ...item, status: newStatus, backendStatus }
            : item
        )
      );

      Alert.alert('Success', `Demand status updated to ${newStatus}`);
    } catch (err) {
      console.error('Error updating demand status:', err);
      Alert.alert('Error', 'Failed to update demand status');
    } finally {
      setLoading(false);
    }
  };

  // Handle viewing/editing a demand
  const handleEditDemand = (demand) => {
    // Navigate to the edit demand modal with the existing buttons and functionality
    navigation.navigate('CompanyOfferModal', {
      offer: {
        id: demand.id,
        name: demand.name,
        date: demand.date,
        status: demand.status,
        description: demand.description,
        // Include any other properties needed for the offer modal
      },
      isEditing: demand.status !== 'Rejected'
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return styles.statusAccepted;
      case 'Rejected':
        return styles.statusRejected;
      case 'Pending':
        return styles.statusPending;
      default:
        return styles.statusDefault;
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return styles.badgeAccepted;
      case 'Rejected':
        return styles.badgeRejected;
      case 'Pending':
        return styles.badgePending;
      default:
        return styles.badgeDefault;
    }
  };

  const renderTabBar = () => {
    const tabs = [
      { key: 'all', label: 'All Offers' },
      { key: 'pending', label: 'Pending' },
      { key: 'accepted', label: 'Accepted' },
      { key: 'rejected', label: 'Rejected' },
    ];

    return (
      <View style={styles.tabBarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBar}
        >
          {tabs.map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                selectedTab === tab.key && styles.activeTab
              ]}
              onPress={() => setSelectedTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === tab.key && styles.activeTabText
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const getNameInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  // Decide what actions to show based on demand status
  const renderActions = (demand) => {
    return (
      <TouchableOpacity
        style={[
          styles.editButton,
          demand.status === 'Rejected' && styles.editButtonRejected
        ]}
        onPress={() => handleEditDemand(demand)}
      >
        <Ionicons
          name={demand.status === 'Rejected' ? "refresh-outline" : "create-outline"}
          size={16}
          color="#fff"
        />
        <Text style={styles.editText}>
          {demand.status === 'Rejected' ? 'New Offer' : 'Edit Offer'}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading && demands.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.centerContent]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading demands...</Text>
      </SafeAreaView>
    );
  }

  if (error && demands.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.centerContent]}>
        <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadDemands}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#e6ecf5" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Offers</Text>
          <Text style={styles.headerSubtitle}>
            {filteredDemands.length} {filteredDemands.length === 1 ? 'offer' : 'offers'} {selectedTab !== 'all' ? `(${selectedTab})` : ''}
          </Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={loadDemands}>
          <Ionicons name="refresh-outline" size={22} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      {renderTabBar()}

      {/* Loading overlay */}
      {loading && demands.length > 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}

      {/* Demands List */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredDemands.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No {selectedTab} offers found</Text>
          </View>
        ) : (
          filteredDemands.map((demand) => (
            <Animated.View key={demand.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.companyInfo}>
                  <View style={styles.logoPlaceholder}>
                    <Text style={styles.logoText}>{getNameInitial(demand.name)}</Text>
                  </View>
                  <View>
                    <Text style={styles.name}>{demand.name || 'Unknown'}</Text>
                    <Text style={styles.date}>Created: {demand.date}</Text>
                  </View>
                </View>
                <View style={getStatusBadgeStyle(demand.status)}>
                  <Text style={[styles.statusText, getStatusStyle(demand.status)]}>
                    {demand.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {demand.description && (
                <View style={styles.descriptionContainer}>
                  <Text style={styles.descriptionTitle}>Message:</Text>
                  <Text style={styles.descriptionText}>{demand.description}</Text>
                </View>
              )}

              <View style={styles.cardFooter}>
                {renderActions(demand)}
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CompanyOfferModal', { isEditing: false })}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default DynamicDemandsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#e6ecf5',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#555',
    marginTop: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#e6ecf5',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d9e6f7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c4dcf7',
  },
  tabBarContainer: {
    backgroundColor: '#e6ecf5',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  tabBar: {
    paddingHorizontal: 15,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#d9e6f7',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    color: '#555',
    fontWeight: '600',
    fontSize: 14,
  },
  activeTabText: {
    color: '#FFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  companyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#d9e6f7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  badgeAccepted: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  badgeRejected: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  badgePending: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  badgeDefault: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(142, 142, 147, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(142, 142, 147, 0.3)',
  },
  statusText: {
    fontSize: 12,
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
  statusDefault: {
    color: '#8E8E93',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  descriptionContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  descriptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  cardFooter: {
    padding: 16,
    paddingTop: 8,
    justifyContent: 'space-between',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    justifyContent: 'center',
    flex: 1,
    marginRight: 8,
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3B30',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    justifyContent: 'center',
    flex: 1,
    marginLeft: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 5,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 10,
    width: 120,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8E8E93',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 10,
    width: 120,
  },
  editButtonRejected: {
    backgroundColor: '#FF9500',
  },
  editText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 5,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
});