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

// Sample company logos (in a real app, these would be proper image imports)
const getCompanyInitials = (name) => {
  return name.split(' ').map(word => word[0]).join('').toUpperCase();
};

const companies = [
  {
    id: 1,
    name: 'InnoTech Solutions',
    location: 'Casablanca, Morocco',
    sector: 'HealthTech, AI, SaaS',
    contact: '+212 600 12 34 56',
    description: 'Leading innovation in healthcare technology solutions with AI-driven platforms.',
  },
  {
    id: 2,
    name: 'GreenFuture Labs',
    location: 'Rabat, Morocco',
    sector: 'Green Energy, IoT',
    contact: '+212 611 22 33 44',
    description: 'Sustainable energy solutions powered by IoT technology for a greener tomorrow.',
  },
];

const DiscoverScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);

  const handleButtonClick = (action, company) => {
    setSelectedCompany(company);
    setModalMessage(`You ${action.toLowerCase()} the investment request for ${company.name}`);
    setModalVisible(true);
  };

  const handleViewProfile = (company) => {
    setSelectedCompany(company);
    setModalMessage(`Viewing profile of ${company.name}`);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <View style={styles.header}>
        <Text style={styles.title}>Discover Companies</Text>
      </View>
      <Text style={styles.subtitle}>Find startups that match your investment goals</Text>
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {companies.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.logoContainer}>
                <Text style={styles.logoText}>{getCompanyInitials(item.name)}</Text>
              </View>
              <View style={styles.companyInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.location}>{item.location}</Text>
              </View>
            </View>
            
            <Text style={styles.description}>{item.description}</Text>
            
            <View style={styles.detailsContainer}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>SECTOR</Text>
                <Text style={styles.detailText}>{item.sector}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>CONTACT</Text>
                <Text style={styles.detailText}>{item.contact}</Text>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.btn, styles.accept]}
                onPress={() => handleButtonClick('Accept', item)}
              >
                <Text style={styles.btnText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.deny]}
                onPress={() => handleButtonClick('Deny', item)}
              >
                <Text style={styles.btnText}>Deny</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.btn, styles.view]}
                onPress={() => handleViewProfile(item)}
              >
                <Text style={styles.btnText}>View Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Modal for feedback */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalMessage}>{modalMessage}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DiscoverScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f6f9f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },

  subtitle: {
    fontSize: 14,
    color: '#6c757d',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  container: {
    padding: 15,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#4361ee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  companyInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 2,
  },
  location: {
    fontSize: 14,
    color: '#6c757d',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#495057',
    marginBottom: 15,
  },
  detailsContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
  },
  detailItem: {
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6c757d',
    marginBottom: 2,
  },
  detailText: {
    fontSize: 14,
    color: '#343a40',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  accept: {
    backgroundColor: '#38b000',
  },
  deny: {
    backgroundColor: '#d90429',
  },
  view: {
    backgroundColor: '#1a3a5f',
  },
  btnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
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
    width: '80%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    color: '#343a40',
    textAlign: 'center',
    lineHeight: 22,
  },
  closeButton: {
    backgroundColor: '#1a3a5f',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});