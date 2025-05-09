'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { LogOut, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const MapComponent = dynamic(() => import('../components/MapComponent'), {
  ssr: false,
});

const investors = [
  {
    id: 1,
    name: 'BMCE Capital / Bank of Africa',
    description: 'Finance, real estate, SMEs, energy',
    address: '26 Rue Abdelkrim Diouri, Casablanca 20000',
    sector: 'Finance',
    latitude: 33.5899,
    longitude: -7.6039,
    phone: '+212 522 49 89 78',
    budget: '20000000',
    details: 'One of Morocco\'s leading banks, offering a full range of financial services, including retail banking, investment banking, and international financial services.'
  },
  {
    id: 2,
    name: 'Al Mada',
    description: 'Energy, telecom, banking, mining, agribusiness, retail',
    address: 'Rue Addoha, Rabat 10000',
    sector: 'Energy',
    latitude: 33.9716,
    longitude: -6.8498,
    phone: '+212 537 77 89 00',
    budget: '15000000',
    details: 'Investment company active across multiple sectors throughout Africa and beyond.'
  },
  {
    id: 3,
    name: 'CDG Invest',
    description: 'Public equity, venture capital, infrastructure',
    address: 'Avenue Hassan II, Rabat 10000',
    sector: 'Finance',
    latitude: 34.0209,
    longitude: -6.8416,
    phone: '+212 537 67 89 12',
    budget: '18000000',
    details: 'CDG Invest manages the strategic investment funds of the state and supports national development.'
  },
];

export default function CompanySpacePage() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState('investors');
  const [selectedSector, setSelectedSector] = useState('');
  const [userPosition, setUserPosition] = useState<[number, number]>([33.5899, -7.6039]);
  const [selectedInvestor, setSelectedInvestor] = useState<any | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);

  const filteredInvestors = selectedSector
    ? investors.filter((inv) => inv.sector.toLowerCase().includes(selectedSector.toLowerCase()))
    : investors;

  function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserPosition([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white relative overflow-hidden">
      {/* NavBar Top */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl z-50 relative">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link href="/companyspace" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Investors</Link>
          <Link href="/companyspace/offers" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Offers</Link>
          <Link href="/companyspace/manage" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Manage</Link>
          <Link href="/companyspace/profile" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Profile</Link>
          <LogOut className="w-5 h-5 cursor-pointer hover:text-blue-300 transition" onClick={() => router.push('/')} />
        </div>
      </nav>

      {/* Filter */}
      <div className="px-4 mt-4">
        <select
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
          value={selectedSector}
          onChange={(e) => setSelectedSector(e.target.value)}
        >
          <option value="">All Sectors</option>
          <option value="Finance">Finance</option>
          <option value="Energy">Energy</option>
          <option value="Retail">Retail</option>
          <option value="Technology">Technology</option>
        </select>
      </div>

      {/* Map Section */}
      <div className="w-full h-64 px-4 my-4 z-0">
        <MapComponent investors={filteredInvestors} />
      </div>

      {/* Investor List */}
      <div className="flex-1 bg-white px-4 pb-6">
        <h2 className="text-xl font-bold text-blue-900 mb-4">Investors</h2>
        <div className="space-y-4">
          {filteredInvestors.map((inv) => (
            <div
              key={inv.id}
              className="bg-gray-100 rounded-xl p-4 shadow flex justify-between items-center hover:shadow-lg transition"
            >
              <div>
                <h3 className="font-semibold text-blue-900 text-lg">{inv.name}</h3>
                <p className="text-sm text-gray-700">{inv.description}</p>
                <p className="text-sm text-gray-600 italic">{inv.address}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {getDistanceKm(userPosition[0], userPosition[1], inv.latitude, inv.longitude).toFixed(1)} km away
                </p>
              </div>
              <button onClick={() => setSelectedInvestor(inv)} className="text-blue-900 text-2xl font-bold hover:scale-110 transition">+</button>
            </div>
          ))}
        </div>
      </div>

      {/* Pop-up for Investor Details */}
      {selectedInvestor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-2xl relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800" onClick={() => setSelectedInvestor(null)}>
              <X size={18} />
            </button>
            <div className="text-center">
              <h2 className="text-xl font-bold text-blue-900 mb-2">{selectedInvestor.name}</h2>
              <p className="text-sm text-gray-700 mb-2"><strong>Location:</strong> {selectedInvestor.address}</p>
              <p className="text-sm text-gray-700 mb-2"><strong>Phone:</strong> {selectedInvestor.phone}</p>
              <p className="text-sm text-gray-700 mb-2"><strong>Sector:</strong> {selectedInvestor.description}</p>
              <p className="text-sm text-gray-700 mb-2"><strong>Budget:</strong> {selectedInvestor.budget} DHS</p>
              <p className="text-sm text-gray-700 mt-2"><strong>Description:</strong> {selectedInvestor.details}</p>
              <button
                onClick={() => setShowOfferModal(true)}
                className="mt-4 bg-blue-900 text-white px-6 py-2 rounded-full hover:bg-blue-800 shadow"
              >
                Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offer Pop-up */}
      {showOfferModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-2xl relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800" onClick={() => setShowOfferModal(false)}>
              <X size={18} />
            </button>
            <h2 className="text-lg font-bold text-blue-900 mb-4">Offer Details</h2>
            <label htmlFor="offerDescription" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea id="offerDescription" className="w-full border p-3 rounded-md focus:ring-2 focus:ring-blue-500 mb-4" placeholder="Description" rows={4}></textarea>
            <div className="flex gap-4">
              <button className="flex-1 bg-blue-900 text-white py-2 rounded-md hover:bg-blue-800" onClick={() => { setShowOfferModal(false); setSelectedInvestor(null); }}>Apply</button>
              <button className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-md hover:bg-gray-400" onClick={() => { setShowOfferModal(false); setSelectedInvestor(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
