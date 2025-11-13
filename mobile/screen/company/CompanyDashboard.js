import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, StyleSheet, Platform, Animated, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaView } from 'react-native';
import { StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import InvestorDetail from '../investor/InvestorDetail';
import { getAllInvestisseurs, findInvestisseursByType } from '../../services/InvestisseurService';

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
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Animated values
  const mapHeightAnim = useState(new Animated.Value(height * 0.4))[0];

  // Use navigation hook
  const navigation = useNavigation();
  const route = useRoute();

  // Extract all unique sectors from the data
  const uniqueSectors = useMemo(() => {
    const sectorSet = new Set();
    investors.forEach(investor => {
      // Use typeOfInvestments from fetched data
      if (investor.typeOfInvestments) {
        const sectors = investor.typeOfInvestments.split(', ');
        sectors.forEach(sector => sectorSet.add(sector.trim()));
      }
    });
    return ['All', ...Array.from(sectorSet)].sort();
  }, [investors]);

  // Filter investors based on selected sector
  const filteredInvestors = useMemo(() => {
    return sectorFilter === 'All'
      ? investors
      : investors.filter(investor =>
          investor.typeOfInvestments?.toLowerCase().includes(sectorFilter.toLowerCase())
        );
  }, [sectorFilter, investors]);

  // Fetch investors data
  const fetchInvestors = async () => {
    try {
      setLoading(true);
      setError(null);
      let data;

      if (sectorFilter === 'All') {
        data = await getAllInvestisseurs();
      } else {
        data = await findInvestisseursByType(sectorFilter);
      }

      // Transform the data to match the required format
      const formattedData = data.map(investor => ({
        id: investor.id.toString(),
        name: investor.name,
        sector: investor.typeOfInvestments,
        description: investor.description,
        // Use actual location data or fallback to default values
        latitude: investor.latitude || 33.5731 + (Math.random() * 0.1 - 0.05),
        longitude: investor.longitude || -7.5898 + (Math.random() * 0.1 - 0.05),
        budget: investor.budget,
        phoneNumber: investor.phoneNumber,
        location: investor.location,
        profilePicPath: investor.profilePicPath
      }));

      setInvestors(formattedData);
    } catch (err) {
      console.error('Error fetching investors:', err);
      setError('Failed to load investors. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestors();
  }, [sectorFilter]);

  useEffect(() => {
    // Get user location
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          console.warn('Location permission denied');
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
  }, [filteredInvestors]);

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
          type: selectedInvestor.sector?.split(',')[0] || 'General', // Just use first sector as type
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

  // Calculate map region based on investors
  const getMapRegion = () => {
    if (filteredInvestors.length === 0) {
      // Default region - Casablanca
      return {
        latitude: 33.5731,
        longitude: -7.5898,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    // If we have investors, calculate bounds
    let minLat = Number.MAX_VALUE;
    let maxLat = Number.MIN_VALUE;
    let minLon = Number.MAX_VALUE;
    let maxLon = Number.MIN_VALUE;

    filteredInvestors.forEach(inv => {
      minLat = Math.min(minLat, inv.latitude);
      maxLat = Math.max(maxLat, inv.latitude);
      minLon = Math.min(minLon, inv.longitude);
      maxLon = Math.max(maxLon, inv.longitude);
    });

    // Add some padding
    const latDelta = (maxLat - minLat) * 1.5 || 0.1;
    const lonDelta = (maxLon - minLon) * 1.5 || 0.1;

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLon + maxLon) / 2,
      latitudeDelta: Math.max(0.01, latDelta),
      longitudeDelta: Math.max(0.01, lonDelta),
    };
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchInvestors();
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

        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={20} color="#0066cc" />
        </TouchableOpacity>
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
          initialRegion={getMapRegion()}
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

      {/* Loading indicator */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Loading investors...</Text>
        </View>
      )}

      {/* Error message */}
      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={24} color="#cc0000" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Empty state */}
      {!loading && !error && filteredInvestors.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={50} color="#999" />
          <Text style={styles.emptyTitle}>No investors found</Text>
          <Text style={styles.emptyText}>
            {sectorFilter !== 'All'
              ? `No investors found for the selected sector: ${sectorFilter}`
              : 'No investors available at the moment'}
          </Text>
          <TouchableOpacity style={styles.refreshEmptyButton} onPress={handleRefresh}>
            <Text style={styles.refreshEmptyText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* List Section */}
      {!loading && !error && filteredInvestors.length > 0 && (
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
                  <Text style={styles.sector} numberOfLines={1}>{item.typeOfInvestments || item.sector}</Text>
                  <Text style={styles.distance}>{distance}</Text>
                </View>

                <TouchableOpacity onPress={() => openModal(item)} style={styles.plusButton}>
                  <Text style={styles.plusText}>+</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          refreshing={loading}
          onRefresh={handleRefresh}
        />
      )}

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
  refreshButton: {
    padding: 8,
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
  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  // Error State
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0066cc',
    borderRadius: 5,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  refreshEmptyButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0066cc',
    borderRadius: 5,
  },
  refreshEmptyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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