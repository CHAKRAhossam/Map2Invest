'use client';

import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ManagePage() {
  const router = useRouter();
  const dmsList = [
    {
      id: 1,
      name: 'Azur Partners',
      location: '8, Rue Ali Abderrazak, 3ᵉ étage, 20330 Casablanca, Maroc',
      sector: 'Fintech, EdTech, HealthTech, B2B/B2C services',
      phone: '+212 522 25 16 81',
    },
    {
      id: 2,
      name: 'SouthBridge A&I',
      location: '23, Route d’Anfa supérieure, Ain Diab, Casablanca, Maroc',
      sector: 'Education, healthcare, finance, green transition',
      phone: '+212 522 79 99 99',
    },
    {
      id: 3,
      name: 'MITC Capital',
      location: 'Technopark, Casablanca, Maroc',
      sector: 'ICT, startups, venture capital',
      phone: '+212 522 22 44 66',
    },
  ];

  const [confirmationMessage, setConfirmationMessage] = useState('');

  const handleDecision = (name: string, action: 'accepted' | 'rejected') => {
    setConfirmationMessage(`Investment ${action} from ${name}`);
    setTimeout(() => setConfirmationMessage(''), 3000);
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Top NavBar */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link href="/companyspace" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Investors</Link>
          <Link href="/companyspace/offers" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Offers</Link>
          <Link href="/companyspace/manage" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Manage</Link>
          <Link href="/companyspace/profile" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Profile</Link>
          <LogOut
            className="w-5 h-5 cursor-pointer hover:text-blue-300 transition"
            onClick={() => router.push('/')}
          />
        </div>
      </nav>

      {/* Pop-up Confirmation */}
      {confirmationMessage && (
        <div className="fixed top-4 right-4 bg-blue-100 border border-blue-300 text-blue-900 px-4 py-2 rounded shadow z-50">
          {confirmationMessage}
        </div>
      )}

      {/* Manage Section */}
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-blue-900 mb-1">List of DMS</h1>
        <p className="text-gray-600 mb-6">Select your suitable investor for your company</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dmsList.map((dms) => (
            <div
              key={dms.id}
              className="bg-[#EDF4FC] p-6 rounded-xl shadow-lg hover:shadow-xl transition"
            >
              <h2 className="text-xl font-bold mb-2 text-blue-900">{dms.name}</h2>
              <p className="text-sm mb-1 text-gray-800">Location: <span className="font-medium">{dms.location}</span></p>
              <p className="text-sm mb-1 text-gray-800">Sector: <span className="font-medium">{dms.sector}</span></p>
              <p className="text-sm mb-4 text-gray-800">Phone: <span className="font-medium">{dms.phone}</span></p>
              <div className="flex gap-3 flex-wrap">
                <button
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
                  onClick={() => handleDecision(dms.name, 'accepted')}
                >
                  Accept
                </button>
                <button
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm"
                  onClick={() => handleDecision(dms.name, 'rejected')}
                >
                  Reject
                </button>
                <button className="bg-white text-blue-900 px-4 py-2 rounded text-sm hover:bg-blue-200">
                  View profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
