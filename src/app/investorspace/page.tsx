'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { LogOut, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const MapComponent = dynamic(() => import('../components/MapComponent'), {
  ssr: false,
});

const companies = [
  {
    id: 1,
    name: 'Chari',
    description: 'B2B E-commerce / Retail',
    address: '10 Rue de Fès, Casablanca, Morocco',
    latitude: 33.5731,
    longitude: -7.5898,
    phone: '+212 522 44 88 77',
    details: 'Chari is a Moroccan B2B e-commerce platform for retailers to order products for their stores and manage inventory with ease.'
  },
  {
    id: 2,
    name: 'HPS',
    description: 'FinTech / Payment Solutions',
    address: 'Rue des Papillons, Casablanca, Morocco',
    latitude: 33.9706,
    longitude: -7.4006,
    phone: '+212 522 55 66 77',
    details: 'HPS is a global provider of payment solutions and services, supporting banks, processors, and financial institutions worldwide.'
  },
  {
    id: 3,
    name: 'Ynna Holding',
    description: 'Industrial / Construction',
    address: 'Zone industrielle, Marrakech, Morocco',
    latitude: 31.6341,
    longitude: -8.0083,
    phone: '+212 524 33 22 11',
    details: 'Ynna Holding is a Moroccan industrial conglomerate involved in construction, real estate, and energy sectors.'
  },
  {
    id: 4,
    name: 'Weego',
    description: 'Mobility / Transport Tech',
    address: 'Rond-Point Hassan II, Casablanca, Morocco',
    latitude: 33.5900,
    longitude: -7.6200,
    phone: '+212 522 49 89 78',
    details: 'Weego is a Moroccan mobility startup founded in 2019. The company offers a Mobility-as-a-Service (MaaS) platform that integrates various transportation options, including buses, trams, trains, taxis, and carpooling services, into a single app. Users can plan, book, and pay for their journeys seamlessly, enhancing urban mobility across African cities.'
  },
];

export default function InvestorDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [userPosition, setUserPosition] = useState<[number, number]>([33.5899, -7.6039]);
  const [selectedCompany, setSelectedCompany] = useState<any | null>(null);
  const [selectedSector, setSelectedSector] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);

  const filteredCompanies = selectedSector
    ? companies.filter((comp) => comp.description.toLowerCase().includes(selectedSector.toLowerCase()))
    : companies;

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

    // Ouvrir automatiquement le popup si paramètre ?openRequestModal=true
    if (searchParams.get('openRequestModal') === 'true') {
      setShowRequestModal(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-white relative overflow-hidden">
      {/* NavBar Top */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl z-50 relative">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link href="/investorspace" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Companies</Link>
          <Link href="/investorspace/requests" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Requests</Link>
          <Link href="/investorspace/manage" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Manage</Link>
          <Link href="/investorspace/profile" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Profile</Link>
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
          <option value="Retail">Retail</option>
          <option value="FinTech">FinTech</option>
          <option value="Industrial">Industrial</option>
          <option value="Construction">Construction</option>
          <option value="Mobility">Mobility</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Education">Education</option>
          <option value="Agritech">Agritech</option>
        </select>
      </div>

      {/* Map Section */}
      <div className="w-full h-64 px-4 my-4 z-0">
        <MapComponent investors={filteredCompanies} />
      </div>

      {/* Company List */}
      <div className="flex-1 bg-white px-4 pb-6">
        <h2 className="text-xl font-bold text-blue-900 mb-4">Companies</h2>
        <div className="space-y-4">
          {filteredCompanies.map((comp) => (
            <div
              key={comp.id}
              className="bg-gray-100 rounded-xl p-4 shadow flex justify-between items-center hover:shadow-lg transition"
            >
              <div>
                <h3 className="font-semibold text-blue-900 text-lg">{comp.name}</h3>
                <p className="text-sm text-gray-700">{comp.description}</p>
                <p className="text-sm text-gray-600 italic">{comp.address}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {getDistanceKm(userPosition[0], userPosition[1], comp.latitude, comp.longitude).toFixed(1)} km away
                </p>
              </div>
              <button onClick={() => setSelectedCompany(comp)} className="text-blue-900 text-2xl font-bold hover:scale-110 transition">+</button>
            </div>
          ))}
        </div>
      </div>

      {/* Pop-up for Company Details */}
      {selectedCompany && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-2xl relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800" onClick={() => setSelectedCompany(null)}>
              <X size={18} />
            </button>
            <div className="text-left">
              <h2 className="text-lg font-bold text-blue-900 text-center mb-2">{selectedCompany.name}</h2>
              <p className="text-sm text-gray-800 mb-1"><strong>Location:</strong> {selectedCompany.address}</p>
              <p className="text-sm text-gray-800 mb-1"><strong>Phone:</strong> {selectedCompany.phone}</p>
              <p className="text-sm text-gray-800 mb-1"><strong>Sector:</strong> {selectedCompany.description}</p>
              <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">{selectedCompany.details}</p>
              <div className="text-center">
                <button
                  className="mt-6 bg-blue-900 text-white px-6 py-2 rounded-full hover:bg-blue-800 shadow"
                  onClick={() => setShowRequestModal(true)}
                >
                  Invest
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up for Request Details */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-2xl relative">
            <button className="absolute top-2 right-2 text-gray-500 hover:text-gray-800" onClick={() => setShowRequestModal(false)}>
              <X size={18} />
            </button>
            <div className="text-left">
              <h2 className="text-lg font-bold text-blue-900 mb-4 text-center">Request details</h2>
              <label htmlFor="investDescription" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                id="investDescription"
                placeholder="Description"
                className="w-full h-24 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring mb-4"
              />
              <div className="flex justify-between gap-2">
                <button className="flex-1 bg-blue-900 text-white py-2 rounded hover:bg-blue-800">Send</button>
                <button className="flex-1 bg-blue-100 text-blue-900 py-2 rounded hover:bg-blue-200" onClick={() => setShowRequestModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
