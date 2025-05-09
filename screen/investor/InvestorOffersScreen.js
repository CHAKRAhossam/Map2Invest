// InvestorOffersScreen.js
import React, { useState } from 'react';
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
// Note: We're not importing the modal directly here

const { width } = Dimensions.get('window');

const offers = [
  { 
    id: 1, 
    name: 'TechHive', 
    date: '21/04/2025, 9:30 AM', 
    status: 'Pending', 
    description: 'I am interested in investing in your AI platform solution. I believe there is significant potential for growth in this sector and would like to discuss terms.'
  },
  { 
    id: 2, 
    name: 'GreenEnergy Co', 
    date: '18/04/2025, 4:15 PM', 
    status: 'Accepted',
    description: 'After reviewing your renewable energy solutions, I would like to invest in your solar panel technology. Your approach to sustainability aligns with my investment goals.'
  },
  { 
    id: 3, 
    name: 'AgriSmart Ltd', 
    date: '12/04/2025, 11:00 AM', 
    status: 'Rejected',
    description: 'I am proposing an investment in your smart farming analytics platform. The agricultural tech space shows promising growth opportunities that I would like to be a part of.'
  },
];

const companyData = {
  'TechHive': {
    id: '10',
    name: 'TechHive',
    sector: 'Software, SaaS, AI',
    description: 'Innovative startup in AI-powered platforms',
    latitude: 33.59,
    longitude: -7.63,
  },
  'GreenEnergy Co': {
    id: '11',
    name: 'GreenEnergy Co',
    sector: 'Renewable Energy',
    description: 'Solar and wind energy solutions provider',
    latitude: 33.61,
    longitude: -7.60,
  },
  'AgriSmart Ltd': {
    id: '12',
    name: 'AgriSmart Ltd',
    sector: 'Agritech',
    description: 'Smart farming technologies and analytics',
    latitude: 33.58,
    longitude: -7.65,
  },
};

const InvestorOffersScreen = ({ route }) => {
  const navigation = useNavigation();
  const [selectedTab, setSelectedTab] = useState('all');
  
  // Filtered offers based on selected tab
  const filteredOffers = selectedTab === 'all' 
    ? offers 
    : offers.filter(offer => offer.status.toLowerCase() === selectedTab.toLowerCase());

  const handleEditOffer = (offer) => {
    // Navigate to the separate modal screen with offer data
    navigation.navigate('InvestorOfferModal', {
      offer: {
        ...offer,
        companyDetails: companyData[offer.name]
      },
      isEditing: offer.status !== 'Rejected'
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

  const getCompanyInitial = (name) => {
    return name.charAt(0);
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
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={22} color="#34C759" />
        </TouchableOpacity>
      </View>
      
      {/* Tab Bar */}
      {renderTabBar()}

      {/* Offers List */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredOffers.length === 0 ? (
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
                    <Text style={styles.sector}>{companyData[offer.name]?.sector || ''}</Text>
                  </View>
                </View>
                <View style={getStatusBadgeStyle(offer.status)}>
                  <Text style={styles.statusText}>{offer.status}</Text>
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
              </View>
              
              <View style={styles.cardFooter}>
                <TouchableOpacity
                  style={[
                    styles.editButton,
                    offer.status === 'Rejected' && styles.editButtonRejected
                  ]}
                  onPress={() => handleEditOffer(offer)}
                >
                  <Ionicons 
                    name={offer.status === 'Rejected' ? "refresh-outline" : "create-outline"} 
                    size={16} 
                    color="#fff" 
                  />
                  <Text style={styles.editText}>
                    {offer.status === 'Rejected' ? 'New Offer' : 'Edit Offer'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>
      
      {/* FAB */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('InvestorDashboard')}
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
    alignSelf: 'center', // centers the button horizontally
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
  cardFooter: {
    padding: 16,
    paddingTop: 8,
    justifyContent: 'space-between',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34C759',
    paddingVertical: 10, // smaller vertical padding
    paddingHorizontal: 12, // reduced horizontal padding
    borderRadius: 6,
    justifyContent: 'center',
    alignSelf: 'center', // centers the button horizontally
    marginVertical: 10,  // adds vertical spacing around the button
    width: 120, // fixed width for smaller button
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