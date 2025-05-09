import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Image,
  StatusBar,
} from 'react-native';

// Sample data for DMS listings
const dms = [
  {
    id: 1,
    name: 'Azur Partners',
    location: '8, Rue Ali Abderrazak, 3ᵉ étage, Casablanca, Maroc',
    sector: 'Fintech, EdTech, HealthTech, B2B/B2C services',
    phone: '+212 522 25 16 61',
    logo: 'https://placeholder.com/logo1', // You would replace with actual logo URL
  },
  {
    id: 2,
    name: 'SouthBridge A&I',
    location: '23, Route dArfna supérieure, Ain Diab, Casablanca',
    sector: 'Education, healthcare, finance, green transition',
    phone: '+212 522 79 99 99',
    logo: 'https://placeholder.com/logo2', // You would replace with actual logo URL
  },
];

// Card component for each DMS listing
const DMSCard = ({ item, onAction, onViewProfile }) => {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.logoPlaceholder}>
          <Text style={styles.logoText}>{item.name.charAt(0)}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.sectorBadge}>{item.sector.split(',')[0]}</Text>
        </View>
      </View>
      
      <View style={styles.cardContent}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Location</Text>
          <Text style={styles.infoValue}>{item.location}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Sectors</Text>
          <Text style={styles.infoValue}>{item.sector}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Contact</Text>
          <Text style={styles.infoValue}>{item.phone}</Text>
        </View>
      </View>
      
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.denyButton]}
          onPress={() => onAction('Deny', item.name)}
        >
          <Text style={styles.denyButtonText}>Deny</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.acceptButton]}
          onPress={() => onAction('Accept', item.name)}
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
    </View>
  );
};

const ManageScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const handleAction = (action, companyName) => {
    setModalMessage(`You ${action.toLowerCase()}ed the request from ${companyName}`);
    setModalVisible(true);
  };

  const handleViewProfile = (company) => {
    // Navigate to profile screen or handle profile view
    console.log(`Viewing profile for ${company.name}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Investor Matches</Text>
        
      </View>
      
      <Text style={styles.subtitle}>Select suitable investors for your company</Text>
      
      <ScrollView contentContainerStyle={styles.container}>
        {dms.map((item) => (
          <DMSCard 
            key={item.id} 
            item={item} 
            onAction={handleAction} 
            onViewProfile={handleViewProfile}
          />
        ))}
      </ScrollView>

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

export default ManageScreen;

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
  searchPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e6ecf5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchText: {
    fontSize: 16,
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