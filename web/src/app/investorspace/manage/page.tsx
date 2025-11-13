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
      name: 'Capital Quant Agency',
      location: 'Casablanca, Morocco',
      sector: 'Fintech / Risk Management',
      phone: '+212 522 22 16 81',
      budget: '200000 dhs',
    },
    {
      id: 2,
      name: 'Jobop',
      location: 'Casablanca, Morocco',
      sector: 'HR Tech / Recruitment',
      phone: '+212 522 79 99 99',
      budget: '340000 dhs',
    },
    {
      id: 3,
      name: 'Sypex',
      location: '11 Rue Blida, 1er Étage, Bureau N°5 Casablanca, Morocco',
      sector: 'AI / Data Analysis',
      phone: '+212 (0) 522 21 00 66',
      budget: '768000 dhs',
    },
  ];

  const [confirmationMessage, setConfirmationMessage] = useState('');

  const handleDecision = (name: string, action: 'accepted' | 'rejected') => {
    setConfirmationMessage(`Company ${action} for ${name}`);
    setTimeout(() => setConfirmationMessage(''), 3000);
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* NavBar identique à /requests */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link href="/investorspace" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Companies</Link>
          <Link href="/investorspace/requests" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Requests</Link>
          <Link href="/investorspace/manage" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Manage</Link>
          <Link href="/investorspace/profile" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Profile</Link>
          <LogOut className="w-5 h-5 cursor-pointer hover:text-blue-300 transition" onClick={() => router.push('/')} />
        </div>
      </nav>

      {/* Confirmation Message */}
      {confirmationMessage && (
        <div className="fixed top-4 right-4 bg-blue-100 border border-blue-300 text-blue-900 px-4 py-2 rounded shadow z-50">
          {confirmationMessage}
        </div>
      )}

      {/* Manage Section */}
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-blue-900 mb-1">List of DMS</h1>
        <p className="text-gray-600 mb-6">Select your suitable company to your investement</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dmsList.map((dms) => (
            <div
              key={dms.id}
              className="bg-[#EDF4FC] p-8 rounded-xl shadow-lg hover:shadow-xl transition"
            >
              <h2 className="text-xl font-bold mb-2 text-blue-900">{dms.name}</h2>
              <p className="text-sm mb-1 text-gray-800">Location: <span className="font-medium">{dms.location}</span></p>
              <p className="text-sm mb-1 text-gray-800">Sector: <span className="font-medium">{dms.sector}</span></p>
              <p className="text-sm mb-1 text-gray-800">Phone: <span className="font-medium">{dms.phone}</span></p>
              <p className="text-sm mb-4 text-gray-800">Budget: <span className="font-medium">{dms.budget}</span></p>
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
