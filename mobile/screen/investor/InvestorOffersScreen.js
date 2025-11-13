// InvestorOffersScreen.js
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
import { getDemandesByExpediteur, getDemandesByDestinataire } from '../../services/DemandeService';
import { getEntrepriseById } from '../../services/EntrepriseService';

const { width } = Dimensions.get('window');

// Map backend status to UI friendly status
const mapStatutToStatus = (statut) => {
  switch (statut) {
    case 'EN_ATTENTE':
      return 'Pending';
    case 'ACCEPTEE':
      return 'Accepted';
    case 'REFUSEE':
      return 'Rejected';
    default:
      return statut;
  }
};

const InvestorOffersScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState('all');
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyDetails, setCompanyDetails] = useState({});

  useEffect(() => {
    loadOffers();
  }, [user]);

  const loadOffers = async () => {
    if (!user || !user.id) {
      console.error('No user ID available');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // For investors, we need to fetch the requests they've sent
      let fetchedOffers = [];

      if (user.role === 'INVESTISSEUR') {
        // Get offers that this investor has sent to companies
        const sentOffers = await getDemandesByExpediteur(user.id);
        fetchedOffers = sentOffers;
      }

      // First pass: Collect all unique company IDs
      const companyIds = fetchedOffers.map(offer =>
        user.role === 'INVESTISSEUR' ? offer.destinataireId : offer.expediteurId
      );

      const uniqueCompanyIds = [...new Set(companyIds)];

      // Second pass: Fetch all company details in parallel
      const companyDetailsPromises = uniqueCompanyIds.map(async (companyId) => {
        try {
          const company = await getEntrepriseById(companyId);
          return { id: companyId, company };
        } catch (error) {
          console.error(`Failed to fetch company details for ID ${companyId}:`, error);
          return { id: companyId, company: null };
        }
      });

      // Wait for all company details to be fetched
      const fetchedCompanyDetails = await Promise.all(companyDetailsPromises);

      // Convert to object format
      const companyDetailsObj = {};
      fetchedCompanyDetails.forEach(item => {
        companyDetailsObj[item.id] = item.company;
      });

      setCompanyDetails(companyDetailsObj);

      // Now transform offers with the fetched company details
      const transformedOffers = fetchedOffers.map(offer => {
        const companyId = user.role === 'INVESTISSEUR' ? offer.destinataireId : offer.expediteurId;
        const company = companyDetailsObj[companyId] || {};

        return {
          id: offer.id,
          name: company.name || 'Unknown Company',
          date: new Date(offer.createdAt).toLocaleString(),
          status: mapStatutToStatus(offer.statut),
          description: offer.message,
          companyDetails: {
            id: companyId,
            name: company.name || 'Unknown Company',
            sector: company.businessSector || 'Unknown Sector',
            description: company.description || 'No description available',
            latitude: company.latitude,
            longitude: company.longitude,
          }
        };
      });

      setOffers(transformedOffers);
    } catch (error) {
      console.error('Error loading offers:', error);
      Alert.alert('Error', 'Failed to load investment offers. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Filtered offers based on selected tab
  const filteredOffers = selectedTab === 'all'
    ? offers
    : offers.filter(offer => offer.status.toLowerCase() === selectedTab.toLowerCase());

  const handleOfferAction = (offer) => {
    // For rejected offers, allow creating a new offer
    if (offer.status === 'Rejected') {
      navigation.navigate('InvestorOfferModal', {
        offer: offer,
        isEditing: false
      });
    }
    // For pending offers, allow editing
    else if (offer.status === 'Pending') {
      navigation.navigate('InvestorOfferModal', {
        offer: offer,
        isEditing: true
      });
    }
    // For accepted offers, just view details (no editing)
    else if (offer.status === 'Accepted') {
      navigation.navigate('InvestorOfferDetails', {
        offer: offer
      });
    }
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

  const getCompanyInitial = (name) => {
    return name?.charAt(0) || '?';
  };

  const getActionButtonText = (status) => {
    switch (status) {
      case 'Accepted':
        return 'View Details';
      case 'Rejected':
        return 'New Offer';
      case 'Pending':
        return 'Edit Offer';
      default:
        return 'View';
    }
  };

  const getActionButtonIcon = (status) => {
    switch (status) {
      case 'Accepted':
        return 'eye-outline';
      case 'Rejected':
        return 'refresh-outline';
      case 'Pending':
        return 'create-outline';
      default:
        return 'eye-outline';
    }
  };

  const getActionButtonStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return styles.viewButton;
      case 'Rejected':
        return styles.newOfferButton;
      case 'Pending':
        return styles.editButton;
      default:
        return styles.viewButton;
    }
  };

  const refreshOffers = () => {
    loadOffers();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f6f9f6" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Investment Offers</Text>
          <Text style={styles.headerSubtitle}>
            {filteredOffers.length} {filteredOffers.length === 1 ? 'offer' : 'offers'} {selectedTab !== 'all' ? `(${selectedTab})` : ''}
          </Text>
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={refreshOffers}>
          <Ionicons name="refresh-outline" size={22} color="#34C759" />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      {renderTabBar()}

      {/* Offers List */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#34C759" />
            <Text style={styles.emptyText}>Loading offers...</Text>
          </View>
        ) : filteredOffers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No {selectedTab} offers found</Text>
          </View>
        ) : (
          filteredOffers.map((offer) => (
            <Animated.View key={offer.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.companyInfo}>
                  <View style={styles.logoPlaceholder}>
                    <Text style={styles.logoText}>{getCompanyInitial(offer.name)}</Text>
                  </View>
                  <View>
                    <Text style={styles.name}>{offer.name}</Text>
                    <Text style={styles.sector}>{offer.companyDetails?.sector || ''}</Text>
                  </View>
                </View>
                <View style={getStatusBadgeStyle(offer.status)}>
                  <Text style={[styles.statusText, getStatusStyle(offer.status)]}>{offer.status}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.tableContainer}>
                <View style={styles.offerDetails}>
                  <View style={styles.detailItem}>
                    <Ionicons name="calendar-outline" size={18} color="#777" />
                    <Text style={styles.detailText}>{offer.date}</Text>
                  </View>
                </View>
                <View style={styles.descriptionContainer}>
                  <Text numberOfLines={2} style={styles.descriptionText}>
                    {offer.description}
                  </Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <TouchableOpacity
                  style={getActionButtonStyle(offer.status)}
                  onPress={() => handleOfferAction(offer)}
                >
                  <Ionicons
                    name={getActionButtonIcon(offer.status)}
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.actionButtonText}>
                    {getActionButtonText(offer.status)}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* FAB to create a new offer */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('InvestorCreateOffer')}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default InvestorOffersScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#f6f9f6',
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
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e8f6e8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d4edd4',
  },
  tabBarContainer: {
    backgroundColor: '#f6f9f6',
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
    backgroundColor: '#e8f6e8',
  },
  activeTab: {
    backgroundColor: '#34C759',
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
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sector: {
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
  tableContainer: {
    padding: 16,
  },
  offerDetails: {
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginRight: 16,
  },
  detailText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#555',
  },
  descriptionContainer: {
    marginTop: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  cardFooter: {
    padding: 16,
    paddingTop: 8,
    alignItems: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    width: 120,
  },
  newOfferButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9500',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    width: 120,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    justifyContent: 'center',
    width: 120,
  },
  actionButtonText: {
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
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
});