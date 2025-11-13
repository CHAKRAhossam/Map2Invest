'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Pencil } from 'lucide-react';
import { useState } from 'react';

export default function OffersPage() {
  const router = useRouter();

  const offers = [
    {
      id: 1,
      investor: 'BMCE Capital / Bank of Africa',
      datetime: 'Today, 7:55 AM',
      status: 'Accepted',
    },
    {
      id: 2,
      investor: 'Afineety Capital',
      datetime: '29/04/2025, 7:55 AM',
      status: 'Accepted',
    },
    {
      id: 3,
      investor: 'CDG Invest',
      datetime: '10/04/2025, 7:55 AM',
      status: 'Rejected',
    },
    {
      id: 4,
      investor: 'Al Mada',
      datetime: '10/04/2025, 7:55 AM',
      status: 'Pending',
    },
  ];

  const [showPopup, setShowPopup] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<any>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Accepted':
        return 'text-green-600';
      case 'Rejected':
        return 'text-red-600';
      case 'Pending':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const handleEditClick = (offer: any) => {
    setSelectedOffer(offer);
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedOffer(null);
  };

  return (
    <div className="min-h-screen bg-white font-sans relative">
      {/* Top NavBar */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl z-50">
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

      {/* Offers Section */}
      <div className="p-6">
        <h1 className="text-xl font-bold text-blue-900 mb-6">My Offers</h1>
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="bg-blue-50 p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-start md:items-center">
              <div className="mb-2 md:mb-0">
                <h2 className="text-blue-900 font-semibold text-lg">{offer.investor}</h2>
                <p className="text-sm text-gray-700">Datetime: {offer.datetime}</p>
                <p className={`text-sm font-medium ${getStatusColor(offer.status)}`}>Status: {offer.status}</p>
              </div>
              <button
                onClick={() => handleEditClick(offer)}
                className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800 transition"
              >
                <Pencil className="w-4 h-4" /> Edit Offer
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Pop-up modal */}
      {showPopup && selectedOffer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-blue-900 mb-4">Edit Offer</h2>
            <p className="text-gray-700 mb-2">Investor: {selectedOffer.investor}</p>
            <textarea
              id="offerDescription"
              placeholder="Offer details..."
              className="w-full h-24 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
                onClick={closePopup}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-blue-900 text-white rounded hover:bg-blue-800"
                onClick={closePopup}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
