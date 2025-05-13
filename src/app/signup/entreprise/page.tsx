'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaBuilding,
  FaPhone,
  FaMapMarkerAlt,
  FaIndustry,
  FaAlignLeft,
  FaImage,
  FaMapPin,
  FaLocationArrow
} from 'react-icons/fa';
import { createEntreprise } from '@/services/entrepriseService';

// Type definitions for Leaflet
interface LeafletWindow extends Window {
  L: {
    map: (element: HTMLElement, options?: any) => LeafletMap;
    tileLayer: (url: string, options?: any) => LeafletTileLayer;
    marker: (latLng: [number, number], options?: any) => LeafletMarker;
  };
}

interface LeafletMap {
  setView: (latLng: [number, number], zoom: number) => void;
  remove: () => void;
}

interface LeafletTileLayer {
  addTo: (map: LeafletMap) => LeafletTileLayer;
}

interface LeafletMarker {
  addTo: (map: LeafletMap) => LeafletMarker;
  setLatLng: (latLng: [number, number]) => void;
  on: (event: string, callback: Function) => void;
  getLatLng: () => { lat: number, lng: number };
}

// City coordinates type
interface CityCoordinates {
  lat: number;
  lng: number;
}

interface MoroccanCities {
  [key: string]: CityCoordinates;
}

export default function CompanySignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    registrationNumber: '',
    phoneNumber: '', // Changed from 'phone' to match backend DTO
    location: '',
    latitude: null as number | null,
    longitude: null as number | null,
    businessSector: '', // Changed from 'sector' to match backend DTO
    description: '',
    profilePic: null as File | null,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');
  const [mapVisible, setMapVisible] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const router = useRouter();

  // Moroccan cities with their coordinates
  const moroccanCities: MoroccanCities = {
    "Casablanca": { lat: 33.5731, lng: -7.5898 },
    "Rabat": { lat: 34.0209, lng: -6.8416 },
    "Marrakech": { lat: 31.6295, lng: -7.9811 },
    "Fès": { lat: 34.0333, lng: -5.0000 },
    "Tanger": { lat: 35.7767, lng: -5.8039 },
    "Agadir": { lat: 30.4278, lng: -9.5981 },
    "Oujda": { lat: 34.6805, lng: -1.9063 },
    "Tétouan": { lat: 35.5889, lng: -5.3626 },
    "Laâyoune": { lat: 27.1418, lng: -13.1867 }
  };

  // Initialize map when component mounts or map visibility changes
  useEffect(() => {
    if (mapVisible && mapRef.current) {
      // Create a script tag for Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const linkCSS = document.createElement('link');
        linkCSS.rel = 'stylesheet';
        linkCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(linkCSS);
      }
      
      // Load Leaflet JS if not already loaded
      const loadLeaflet = () => {
        if (typeof window !== 'undefined') {
          if (!window.hasOwnProperty('L') && !document.querySelector('script[src*="leaflet.js"]')) {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js';
            script.async = true;
            script.onload = initializeMap;
            document.head.appendChild(script);
          } else {
            // Leaflet is already loaded
            initializeMap();
          }
        }
      };
      
      loadLeaflet();
    }
    
    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        } catch (e) {
          console.error('Error cleaning up map:', e);
        }
      }
    };
  }, [mapVisible]);

  const initializeMap = () => {
    if (!mapVisible || !mapRef.current || typeof window === 'undefined') return;
    
    // Check if Leaflet is loaded
    if (!(window as unknown as LeafletWindow).L) {
      console.error('Leaflet not loaded yet');
      return;
    }
    
    const L = (window as unknown as LeafletWindow).L;
    
    // Clear existing map if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    
    // Center map on Morocco initially
    const initialCenter: [number, number] = [31.7917, -7.0926]; // [lat, lng] for center of Morocco
    const map = L.map(mapRef.current).setView(initialCenter, 6);
    mapInstanceRef.current = map;
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Initial marker position
    let markerPosition: [number, number] = initialCenter;
    
    // If city is already selected, use its coordinates
    if (formData.location && moroccanCities[formData.location]) {
      const cityCoords = moroccanCities[formData.location];
      markerPosition = [cityCoords.lat, cityCoords.lng];
      map.setView(markerPosition, 12);
    }
    
    // Create a draggable marker
    const marker = L.marker(markerPosition, {
      draggable: true,
      title: "Drag to select your company location"
    }).addTo(map);
    
    markerRef.current = marker;
    
    // Update coordinates when marker is dragged
    marker.on('dragend', function() {
      const position = marker.getLatLng();
      setFormData(prev => ({
        ...prev,
        latitude: position.lat,
        longitude: position.lng
      }));
    });
    
    // Update form data with initial marker position
    setFormData(prev => ({
      ...prev,
      latitude: markerPosition[0],
      longitude: markerPosition[1]
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { id, value, files } = e.target as HTMLInputElement;
    
    if (id === 'profilePic' && files) {
      setFormData({ ...formData, profilePic: files[0] });
    } else if (id === 'location') {
      const selectedCity = value;
      let updatedFormData = { ...formData, location: selectedCity };
      
      // Update coordinates if a city is selected
      if (selectedCity && moroccanCities[selectedCity]) {
        const cityCoords = moroccanCities[selectedCity];
        updatedFormData = {
          ...updatedFormData,
          latitude: cityCoords.lat,
          longitude: cityCoords.lng
        };
        
        // Update marker position if map is already initialized
        if (markerRef.current && typeof window !== 'undefined' && 
            (window as unknown as LeafletWindow).L && mapInstanceRef.current) {
          markerRef.current.setLatLng([cityCoords.lat, cityCoords.lng]);
          mapInstanceRef.current.setView([cityCoords.lat, cityCoords.lng], 12);
        }
      }
      
      setFormData(updatedFormData);
    } else if (id === 'sector') {
      // Handle the businessSector field which has a different name in the form
      setFormData({ ...formData, businessSector: value });
    } else if (id === 'phone') {
      // Handle the phoneNumber field which has a different name in the form
      setFormData({ ...formData, phoneNumber: value });
    } else {
      setFormData({ ...formData, [id]: value });
    }
  };

  const toggleMapVisibility = () => {
    setMapVisible(!mapVisible);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, registrationNumber, phoneNumber, location, latitude, longitude, businessSector, description, profilePic } = formData;

    if (!name || !registrationNumber || !phoneNumber || !location || latitude === null || longitude === null || !businessSector || !description || !profilePic) {
      setError('Please fill in all fields and select your location on the map.');
      return;
    }

    if (!/^\d+$/.test(registrationNumber)) {
      setError('Registration number must contain only digits.');
      return;
    }

    // Get the user ID from local storage (similar to investor form)
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setError('User not found. Please register as a user first.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    
    try {
      // Create the company DTO that matches the backend expectations
      const entrepriseDTO = {
        userId: parseInt(userId),
        name,
        registrationNumber,
        phoneNumber,
        longitude,
        latitude,
        businessSector,
        description,
        profilePic
      };

      // Send data to backend using the API service
      const result = await createEntreprise(entrepriseDTO);
      console.log('Company registration successful:', result);
      setSubmitSuccess(true);
      
      // Redirect to company space after successful submission
      setTimeout(() => {
        router.push('/companyspace');
      }, 2000);
    } catch (error: any) {
      console.error('Error registering company:', error);
      if (error.response && error.response.data && error.response.data.message) {
        setError(error.response.data.message);
      } else {
        setError(error.message || 'Failed to register company. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Image Section */}
      <div className="md:w-1/2 hidden md:flex items-center justify-center p-6">
        <img
          src="/assets/assets/image1.png"
          alt="Company"
          className="w-full max-h-[600px] object-contain"
        />
      </div>

      {/* Right Form Section */}
      <div className="md:w-1/2 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <h2 className="text-xl font-bold text-blue-900 mb-6">Company Information</h2>
          
          {submitSuccess && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              Company registered successfully! Redirecting to dashboard...
            </div>
          )}
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center border rounded-md px-3">
              <FaBuilding className="text-gray-500 mr-2" />
              <input
                id="name"
                type="text"
                placeholder="Company name"
                value={formData.name}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaBuilding className="text-gray-500 mr-2" />
              <input
                id="registrationNumber"
                type="text"
                placeholder="Company registration number"
                value={formData.registrationNumber}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaPhone className="text-gray-500 mr-2" />
              <input
                id="phone"
                type="tel"
                placeholder="+212"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex flex-col space-y-2">
              <div className="flex items-center border rounded-md px-3">
                <FaMapMarkerAlt className="text-gray-500 mr-2" />
                <select
                  id="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full py-2 bg-transparent focus:outline-none"
                  disabled={isSubmitting}
                >
                  <option value="">Select a city</option>
                  {Object.keys(moroccanCities).map(city => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={toggleMapVisibility}
                  className="flex items-center text-blue-600 text-sm hover:text-blue-800"
                  disabled={isSubmitting}
                >
                  <FaMapPin className="mr-1" />
                  {mapVisible ? 'Hide Map' : 'Show Map to Refine Location'}
                </button>
                
                {formData.latitude !== null && formData.longitude !== null && (
                  <span className="ml-auto text-xs text-gray-500">
                    Lat: {formData.latitude.toFixed(4)}, Lng: {formData.longitude.toFixed(4)}
                  </span>
                )}
              </div>
              
              {mapVisible && (
                <div className="border rounded-md h-64 w-full relative">
                  <div ref={mapRef} className="h-full w-full"></div>
                  <button 
                    type="button"
                    onClick={() => {
                      if (navigator.geolocation) {
                        navigator.geolocation.getCurrentPosition(
                          (position) => {
                            const userLat = position.coords.latitude;
                            const userLng = position.coords.longitude;
                            
                            // Update the map view and marker
                            if (mapInstanceRef.current && markerRef.current) {
                              mapInstanceRef.current.setView([userLat, userLng], 15);
                              markerRef.current.setLatLng([userLat, userLng]);
                              
                              // Update form data
                              setFormData(prev => ({
                                ...prev,
                                latitude: userLat,
                                longitude: userLng
                              }));
                            }
                          },
                          (error) => {
                            console.error("Error getting location:", error);
                            setError("Could not get your current location. Please select manually.");
                          }
                        );
                      } else {
                        setError("Geolocation is not supported by your browser. Please select location manually.");
                      }
                    }}
                    className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                    title="Use my current location"
                    disabled={isSubmitting}
                  >
                    <FaLocationArrow className="text-blue-600" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaIndustry className="text-gray-500 mr-2" />
              <select
                id="sector"
                value={formData.businessSector}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
                disabled={isSubmitting}
              >
                <option value="">Select sector</option>
                <option value="Technology">Technology</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Transport">Transport</option>
                <option value="Construction">Construction</option>
                <option value="Tourism">Tourism</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Retail">Retail</option>
                <option value="Legal">Legal</option>
              </select>
            </div>

            <div className="flex items-start border rounded-md px-3">
              <FaAlignLeft className="text-gray-500 mt-3 mr-2" />
              <textarea
                id="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none resize-none"
                rows={3}
                disabled={isSubmitting}
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaImage className="text-gray-500 mr-2" />
              <input
                id="profilePic"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
                disabled={isSubmitting}
              />
            </div>

            <div className="flex justify-between space-x-4 mt-4">
              <button
                type="submit"
                className={`${
                  isSubmitting 
                    ? 'bg-gray-500' 
                    : 'bg-blue-900 hover:bg-blue-800'
                } text-white w-full py-2 rounded-md transition`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Processing...' : 'Continue'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/companyspace')}
                className="bg-blue-900 text-white w-full py-2 rounded-md hover:bg-blue-800 transition"
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}