'use client';

import { useState, useEffect, useRef } from 'react';
import { createInvestisseur } from '@/services/investisseurService';
import { useRouter } from 'next/navigation';
import {
  FaUserTie,
  FaPhone,
  FaMapMarkerAlt,
  FaHandshake,
  FaMoneyBillWave,
  FaAlignLeft,
  FaImage,
  FaMapPin,
  FaLocationArrow
} from 'react-icons/fa';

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

// Form data interface
interface InvestorFormData {
  name: string;
  phone: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
  type: string;
  budget: string;
  description: string;
  profile: File | null;
}

export default function InvestorSignupPage() {
  const [formData, setFormData] = useState<InvestorFormData>({
    name: '',
    phone: '',
    city: '',
    latitude: null,
    longitude: null,
    type: '',
    budget: '',
    description: '',
    profile: null,
  });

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

  // Initialize map when component mounts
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
    if (formData.city && moroccanCities[formData.city]) {
      const cityCoords = moroccanCities[formData.city];
      markerPosition = [cityCoords.lat, cityCoords.lng];
      map.setView(markerPosition, 12);
    }
    
    // Create a draggable marker
    const marker = L.marker(markerPosition, {
      draggable: true,
      title: "Drag to select your location"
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
    const { id, value } = e.target;
    
    if (id === 'profile' && (e.target as HTMLInputElement).files) {
      setFormData({ ...formData, profile: (e.target as HTMLInputElement).files![0] });
    } else if (id === 'city') {
      const selectedCity = value;
      let updatedFormData = { ...formData, city: selectedCity };
      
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
    } else {
      setFormData({ ...formData, [id]: value });
    }
  };

  const toggleMapVisibility = () => {
    setMapVisible(!mapVisible);
  };

  // Only showing the handleSubmit function for clarity
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, phone, city, latitude, longitude, type, budget, description, profile } = formData;

    if (!name || !phone || !city || latitude === null || longitude === null || !type || !budget || !description || !profile) {
      setError('Please fill in all fields and select your location on the map.');
      return;
    }

    if (!/^\d+$/.test(budget)) {
      setError('Budget must be a number.');
      return;
    }

    setError('');
    
    try {
      // Get the user ID from local storage or context
      const userId = localStorage.getItem('userId');
      if (!userId) {
        throw new Error('User not found. Please register as a user first.');
      }

      // Create the investor DTO - Note that we only send JSON data, not the file
      const investorDTO = {
        userId: parseInt(userId),
        name,
        phoneNumber: phone,
        longitude,
        latitude,
        typeOfInvestments: type,
        budget: parseFloat(budget),
        description,
        // The file will be sent separately
        profilePic: profile 
      };

      // Call the service to create the investor
      const response = await createInvestisseur(investorDTO);
      console.log('Investor created successfully:', response);
      
      // Redirect to dashboard or success page
      router.push('/investorspace');
    } catch (error: any) {
      console.error('Error creating investor:', error);
      setError(error.response?.data?.message || error.message || 'Failed to create investor profile');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left image section */}
      <div className="md:w-1/2 hidden md:flex items-center justify-center p-6">
        <img
          src="/assets/assets/image1.png"
          alt="Investor"
          className="w-full max-h-[600px] object-contain"
        />
      </div>

      {/* Right form section */}
      <div className="md:w-1/2 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <h2 className="text-xl font-bold text-blue-900 mb-6 text-center">Investor Information</h2>
          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center border rounded-md px-3">
              <FaUserTie className="text-gray-500 mr-2" />
              <input
                id="name"
                type="text"
                placeholder="Full name or Organisation name"
                value={formData.name}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaPhone className="text-gray-500 mr-2" />
              <input
                id="phone"
                type="tel"
                placeholder="+212"
                value={formData.phone}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <div className="flex items-center border rounded-md px-3">
                <FaMapMarkerAlt className="text-gray-500 mr-2" />
                <select
                  id="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full py-2 bg-transparent focus:outline-none"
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
                  >
                    <FaLocationArrow className="text-blue-600" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaHandshake className="text-gray-500 mr-2" />
              <select
                id="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              >
                <option value="">Select investor type</option>
                <option value="Angel">Angel Investor</option>
                <option value="Venture Capital">Venture Capital</option>
                <option value="Private Equity">Private Equity</option>
                <option value="Corporate">Corporate Investor</option>
                <option value="Individual">Individual</option>
              </select>
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaMoneyBillWave className="text-gray-500 mr-2" />
              <input
                id="budget"
                type="text"
                placeholder="Budget in DHS"
                value={formData.budget}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              />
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
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaImage className="text-gray-500 mr-2" />
              <input
                id="profile"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              />
            </div>

            <div className="flex justify-between space-x-4 mt-4">
              <button
                type="submit"
                className="bg-blue-900 text-white w-full py-2 rounded-md hover:bg-blue-800 transition"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={() => router.push('/')}
                className="bg-blue-900 text-white w-full py-2 rounded-md hover:bg-blue-800 transition"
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