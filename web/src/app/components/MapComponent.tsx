'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';

// Corriger les icônes manquantes
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Fonction pour calculer la distance (Haversine)
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

type Investor = {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
};

export default function MapComponent({ investors }: { investors: Investor[] }) {
  const [userPosition, setUserPosition] = useState<[number, number]>([33.5899, -7.6039]); // Default: Casablanca

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserPosition([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  }, []);

  return (
    <MapContainer center={userPosition} zoom={6} scrollWheelZoom={false} className="h-full w-full rounded-lg">
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Position de l'utilisateur */}
      <Marker position={userPosition}>
        <Popup>You are here</Popup>
      </Marker>

      {/* Pins des investisseurs */}
      {investors.map((inv) => (
        <Marker key={inv.id} position={[inv.latitude, inv.longitude]}>
          <Popup>
            <strong>{inv.name}</strong>
            <br />
            {inv.description}
            <br />
            {userPosition && (
              <span className="text-sm text-gray-600">
                {getDistanceKm(userPosition[0], userPosition[1], inv.latitude, inv.longitude).toFixed(1)} km away
              </span>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
