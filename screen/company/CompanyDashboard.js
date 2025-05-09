import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, StyleSheet, Platform, Animated } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaView } from 'react-native';
import { StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import InvestorDetail from '../investor/InvestorDetail';

const { width, height } = Dimensions.get('window');

const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

const CompanyDashboard = () => {
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [sectorFilter, setSectorFilter] = useState('All');
  const [mapKey, setMapKey] = useState(1);
  const [isExpandedMap, setIsExpandedMap] = useState(false);
  
  // Animated values
  const mapHeightAnim = useState(new Animated.Value(height * 0.4))[0];

  // Use navigation hook
  const navigation = useNavigation();
  const route = useRoute();

  // Investors data
  const investors = [
    {
      id: '1',
      name: 'BMCE Capital / Bank of Africa',
      sector: 'Finance, real estate, SMEs, energy',
      description: 'Investment bank across Africa',
      latitude: 33.5731,
      longitude: -7.5898,
    },
    {
      id: '2',
      name: 'Al Mada',
      sector: 'Energy, telecom, banking, mining',
      description: 'Multisector holding company',
      latitude: 33.6,
      longitude: -7.62,
    },
    {
      id: '3',
      name: 'Afineety Capital',
      sector: 'Technology, startups',
      description: 'VC firm focused on tech',
      latitude: 33.57,
      longitude: -7.61,
    },
    {
      id: '4',
      name: 'CDG Invest',
      sector: 'Infrastructure, tourism',
      description: 'Government-backed investment fund',
      latitude: 33.59,
      longitude: -7.60,
    },
  ];

  // Extract all unique sectors from the data
  const uniqueSectors = useMemo(() => {
    const sectorSet = new Set();
    investors.forEach(investor => {
      const sectors = investor.sector.split(', ');
      sectors.forEach(sector => sectorSet.add(sector.trim()));
    });
    return ['All', ...Array.from(sectorSet)].sort();
  }, []);

  // Filter investors based on selected sector
  const filteredInvestors = useMemo(() => {
    return sectorFilter === 'All' 
      ? investors 
      : investors.filter(investor => 
          investor.sector.toLowerCase().includes(sectorFilter.toLowerCase())
        );
  }, [sectorFilter]);

  useEffect(() => {
    // Get user location
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Permission denied');
          return;
        }
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation(location.coords);
      } catch (error) {
        console.error('Error getting location:', error);
      }
    })();

    // Handle data coming back from CompanyOfferModal
    if (route.params?.updatedOffer) {
      // Do something with the updated offer data
      console.log('Offer updated:', route.params.updatedOffer);
      
      // Clear the params after handling to prevent re-processing
      navigation.setParams({ updatedOffer: undefined });
    }
  }, [route.params]);

  // Force map refresh when filter changes
  useEffect(() => {
    setMapKey(prev => prev + 1);
  }, [sectorFilter]);

  const openModal = (investor) => {
    setSelectedInvestor(investor);
    setModalVisible(true);
    // Collapse map when opening modal
    toggleMapSize(false);
  };

  const closeModal = () => {
    setSelectedInvestor(null);
    setModalVisible(false);
  };

  const handleOffer = () => {
    setModalVisible(false);
    
    // Instead of showing a modal, navigate to the CompanyOfferModal screen
    if (selectedInvestor) {
      // Create an offer object with initial data
      const offer = {
        id: `offer-${Date.now()}`, // Generate temporary ID
        name: selectedInvestor.name,
        status: 'Pending',
        date: new Date().toLocaleString(),
        investorDetails: {
          type: selectedInvestor.sector.split(',')[0], // Just use first sector as type
          id: selectedInvestor.id
        },
        description: '', // Empty description to start
      };
      
      // Navigate to the CompanyOfferModal screen with the offer data
      navigation.navigate('CompanyOfferModal', {
        offer,
        isEditing: false
      });
    }
  };

  const handleSectorChange = (value) => {
    setSectorFilter(value);
  };

  // Toggle map size between normal and expanded
  const toggleMapSize = (expand = null) => {
    const newState = expand !== null ? expand : !isExpandedMap;
    setIsExpandedMap(newState);
    
    Animated.timing(mapHeightAnim, {
      toValue: newState ? height * 0.7 : height * 0.4,
      duration: 300,
      useNativeDriver: false
    }).start();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Compact Filter Header */}
      <View style={styles.compactFilterContainer}>
        <View style={styles.filterLabel}>
          <Ionicons name="funnel-outline" size={16} color="#0066cc" />
          <Text style={styles.filterLabelText}>Filter sector</Text>
        </View>
        
        {Platform.OS === 'ios' ? (
          <View style={styles.compactPickerContainer}>
            <Picker
              selectedValue={sectorFilter}
              style={styles.compactPickerIOS}
              onValueChange={handleSectorChange}
              itemStyle={styles.pickerItemIOS}
            >
              {uniqueSectors.map((sector, index) => (
                <Picker.Item key={index} label={sector} value={sector} />
              ))}
            </Picker>
          </View>
        ) : (
          <Picker
            selectedValue={sectorFilter}
            style={styles.compactPicker}
            onValueChange={handleSectorChange}
          >
            {uniqueSectors.map((sector, index) => (
              <Picker.Item key={index} label={sector} value={sector} />
            ))}
          </Picker>
        )}
      </View>

      {/* Selected Sector Chip */}
      {sectorFilter !== 'All' && (
        <View style={styles.chipContainer}>
          <View style={styles.chip}>
            <Ionicons name="checkmark-circle" size={14} color="#0066cc" />
            <Text style={styles.chipText}>{sectorFilter}</Text>
            <TouchableOpacity onPress={() => setSectorFilter('All')}>
              <Ionicons name="close-circle" size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Map Section with Resize Handle */}
      <Animated.View style={[styles.mapContainer, { height: mapHeightAnim }]}>
        <MapView
          key={mapKey}
          style={styles.map}
          initialRegion={{
            latitude: 33.5731,
            longitude: -7.5898,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
        >
          {filteredInvestors.map((inv) => (
            <Marker
              key={inv.id}
              coordinate={{ latitude: inv.latitude, longitude: inv.longitude }}
              title={inv.name}
              description={inv.sector}
              onPress={() => openModal(inv)}
            />
          ))}
        </MapView>
        
        {/* Map resize handle */}
        <TouchableOpacity 
          style={styles.mapResizeHandle} 
          onPress={() => toggleMapSize()}
        >
          <Ionicons 
            name={isExpandedMap ? "chevron-up" : "chevron-down"} 
            size={24} 
            color="#0066cc" 
          />
        </TouchableOpacity>
      </Animated.View>

      {/* List Section */}
      <FlatList
        data={filteredInvestors}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const distance = userLocation
            ? `${getDistanceFromLatLonInKm(
                userLocation.latitude,
                userLocation.longitude,
                item.latitude,
                item.longitude
              )} km`
            : '...';

          return (
            <View style={styles.investorItem}>
              <View style={styles.investorInfo}>
                <Text style={styles.investorName}>{item.name}</Text>
                <Text style={styles.sector} numberOfLines={1}>{item.sector}</Text>
                <Text style={styles.distance}>{distance}</Text>
              </View>

              <TouchableOpacity onPress={() => openModal(item)} style={styles.plusButton}>
                <Text style={styles.plusText}>+</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Investor Detail Modal */}
      {selectedInvestor && (
        <InvestorDetail
          visible={modalVisible}
          onClose={closeModal}
          investor={selectedInvestor}
          onOffer={handleOffer}
        />
      )}
    </SafeAreaView>
  );
};

export default CompanyDashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  // Compact Filter Header
  compactFilterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f8f8f8',
  },
  filterLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterLabelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginLeft: 4,
  },
  compactPickerContainer: {
    width: width * 0.5,
    height: 35,
    overflow: 'hidden',
  },
  compactPicker: {
    width: width * 0.5, 
    height: 35,
  },
  compactPickerIOS: {
    width: width * 0.5,
    height: 100,
    marginTop: -32,
    marginBottom: -32,
  },
  pickerItemIOS: {
    height: 100,
    fontSize: 16,
  },
  // Selected Filter Chip
  chipContainer: {
    flexDirection: 'row',
    padding: 6,
    backgroundColor: '#f2f8ff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f0ff',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cce0ff',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#0066cc',
    marginHorizontal: 4,
  },
  // Map Section
  mapContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapResizeHandle: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 2,
    paddingHorizontal: 16,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#ccc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  // Investor List
  investorItem: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  investorInfo: {
    flex: 1,
  },
  investorName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  sector: {
    fontSize: 14,
    color: '#666',
  },
  distance: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
  },
  plusButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  plusText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 24,
  },
});