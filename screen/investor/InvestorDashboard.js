import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, StyleSheet, Platform, Animated, ActivityIndicator, RefreshControl } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { SafeAreaView } from 'react-native';
import { StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import CompanyDetail from '../company/CompanyDetail';
import { getAllEntreprises, findEntreprisesByBusinessSector } from '../../services/EntrepriseService';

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

const InvestorDashboard = () => {
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [sectorFilter, setSectorFilter] = useState('All');
  const [mapKey, setMapKey] = useState(1);
  const [isExpandedMap, setIsExpandedMap] = useState(false);

  // New state variables for dynamic data
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [uniqueSectors, setUniqueSectors] = useState(['All']);

  // Animated values
  const mapHeightAnim = useState(new Animated.Value(height * 0.4))[0];

  // Use navigation hook
  const navigation = useNavigation();

  // Filter companies based on selected sector
  const filteredCompanies = useMemo(() => {
    return sectorFilter === 'All'
      ? companies
      : companies.filter(company =>
          company.businessSector && company.businessSector.toLowerCase().includes(sectorFilter.toLowerCase())
        );
  }, [sectorFilter, companies]);

  // Function to fetch all companies
  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getAllEntreprises();

      // Transform API data to match the expected format
      const formattedData = data.map(company => ({
        id: company.id.toString(),
        name: company.name,
        sector: company.businessSector || 'Uncategorized',
        description: company.description || 'No description available',
        latitude: parseFloat(company.latitude) || 33.57, // Default to Casablanca if not available
        longitude: parseFloat(company.longitude) || -7.59,
        // Add other properties as needed
        registrationNumber: company.registrationNumber,
        phoneNumber: company.phoneNumber,
        profilePicPath: company.profilePicPath
      }));

      setCompanies(formattedData);

      // Extract unique sectors from the data
      const sectorSet = new Set();
      formattedData.forEach(company => {
        if (company.sector) {
          const sectors = company.sector.split(', ');
          sectors.forEach(sector => sectorSet.add(sector.trim()));
        }
      });
      setUniqueSectors(['All', ...Array.from(sectorSet)].sort());

    } catch (err) {
      console.error('Failed to fetch companies:', err);
      setError('Failed to load companies. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch companies by sector
  const fetchCompaniesBySector = useCallback(async (sector) => {
    if (sector === 'All') {
      fetchCompanies();
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await findEntreprisesByBusinessSector(sector);

      // Transform API data to match the expected format
      const formattedData = data.map(company => ({
        id: company.id.toString(),
        name: company.name,
        sector: company.businessSector || 'Uncategorized',
        description: company.description || 'No description available',
        latitude: parseFloat(company.latitude) || 33.57,
        longitude: parseFloat(company.longitude) || -7.59,
        registrationNumber: company.registrationNumber,
        phoneNumber: company.phoneNumber,
        profilePicPath: company.profilePicPath
      }));

      setCompanies(formattedData);

    } catch (err) {
      console.error(`Failed to fetch companies for sector ${sector}:`, err);
      setError(`Failed to load companies for ${sector}. Please try again.`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (sectorFilter === 'All') {
      fetchCompanies();
    } else {
      fetchCompaniesBySector(sectorFilter);
    }
  }, [fetchCompanies, fetchCompaniesBySector, sectorFilter]);

  // Refresh data when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchCompanies();

      return () => {
        // Cleanup if needed
      };
    }, [fetchCompanies])
  );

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

    // Initial data fetch
    fetchCompanies();
  }, [fetchCompanies]);

  // When sector filter changes, fetch filtered data
  useEffect(() => {
    if (sectorFilter !== 'All') {
      fetchCompaniesBySector(sectorFilter);
    } else {
      fetchCompanies();
    }

    // Force map refresh when filter changes
    setMapKey(prev => prev + 1);
  }, [sectorFilter, fetchCompaniesBySector, fetchCompanies]);

  const openModal = (company) => {
    setSelectedCompany(company);
    setModalVisible(true);
    // Collapse map when opening modal
    toggleMapSize(false);
  };

  const closeModal = () => {
    setSelectedCompany(null);
    setModalVisible(false);
  };

  const handleOffer = () => {
    setModalVisible(false);

    // Navigate to the InvestorOfferModal screen with the selected company
    if (selectedCompany) {
      navigation.navigate('InvestorOfferModal', {
        offer: {
          name: selectedCompany.name,
          companyDetails: selectedCompany,
          status: 'Pending',
          date: new Date().toLocaleString()
        },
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

  // Calculate initial map region based on companies
  const getInitialRegion = () => {
    if (filteredCompanies.length === 0) {
      // Default to Casablanca if no companies
      return {
        latitude: 33.5731,
        longitude: -7.5898,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    // If we have companies, calculate the center and span
    let minLat = Number.MAX_VALUE;
    let maxLat = Number.MIN_VALUE;
    let minLng = Number.MAX_VALUE;
    let maxLng = Number.MIN_VALUE;

    filteredCompanies.forEach(company => {
      minLat = Math.min(minLat, company.latitude);
      maxLat = Math.max(maxLat, company.latitude);
      minLng = Math.min(minLng, company.longitude);
      maxLng = Math.max(maxLng, company.longitude);
    });

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;

    // Add some padding
    const latDelta = (maxLat - minLat) * 1.2 || 0.1;
    const lngDelta = (maxLng - minLng) * 1.2 || 0.1;

    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(0.01, latDelta),
      longitudeDelta: Math.max(0.01, lngDelta),
    };
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Compact Filter Header */}
      <View style={styles.compactFilterContainer}>
        <View style={styles.filterLabel}>
          <Ionicons name="funnel-outline" size={16} color="#34C759" />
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
            <Ionicons name="checkmark-circle" size={14} color="#34C759" />
            <Text style={styles.chipText}>{sectorFilter}</Text>
            <TouchableOpacity onPress={() => setSectorFilter('All')}>
              <Ionicons name="close-circle" size={16} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Map Section with Resize Handle */}
      <Animated.View style={[styles.mapContainer, { height: mapHeightAnim }]}>
        {loading && filteredCompanies.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#34C759" />
            <Text style={styles.loadingText}>Loading companies...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={24} color="#FF3B30" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <MapView
            key={mapKey}
            style={styles.map}
            initialRegion={getInitialRegion()}
          >
            {filteredCompanies.map((company) => (
              <Marker
                key={company.id}
                coordinate={{ latitude: company.latitude, longitude: company.longitude }}
                title={company.name}
                description={company.sector}
                onPress={() => openModal(company)}
              />
            ))}
          </MapView>
        )}

        {/* Map resize handle */}
        <TouchableOpacity
          style={styles.mapResizeHandle}
          onPress={() => toggleMapSize()}
        >
          <Ionicons
            name={isExpandedMap ? "chevron-up" : "chevron-down"}
            size={24}
            color="#34C759"
          />
        </TouchableOpacity>
      </Animated.View>

      {/* List Section */}
      {loading && companies.length === 0 ? (
        <View style={styles.fullLoadingContainer}>
          <ActivityIndicator size="large" color="#34C759" />
          <Text style={styles.loadingText}>Loading companies...</Text>
        </View>
      ) : error && companies.length === 0 ? (
        <View style={styles.fullErrorContainer}>
          <Ionicons name="alert-circle-outline" size={32} color="#FF3B30" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredCompanies}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={32} color="#999" />
              <Text style={styles.emptyText}>No companies found</Text>
              {sectorFilter !== 'All' && (
                <Text style={styles.emptySubText}>Try changing your filter</Text>
              )}
            </View>
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#34C759"]}
              tintColor="#34C759"
            />
          }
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
              <View style={styles.companyItem}>
                <View style={styles.companyInfo}>
                  <Text style={styles.companyName}>{item.name}</Text>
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
      )}

      {/* Company Detail Modal */}
      {selectedCompany && (
        <CompanyDetail
          visible={modalVisible}
          onClose={closeModal}
          company={selectedCompany}
          onOffer={handleOffer}
        />
      )}
    </SafeAreaView>
  );
};

export default InvestorDashboard;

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
    backgroundColor: '#f2fff7',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6ffee',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ccf2d6',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#34C759',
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
  // Company List
  companyItem: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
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
    backgroundColor: '#34C759',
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
  // Loading and Error States
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  fullLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  fullErrorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorText: {
    marginTop: 10,
    fontSize: 14,
    color: '#FF3B30',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  retryButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#34C759',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  // Empty State
  emptyContainer: {
    flex: 1,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});