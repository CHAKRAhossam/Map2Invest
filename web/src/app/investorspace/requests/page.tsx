'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Pencil } from 'lucide-react';
import { useState } from 'react';

export default function RequestsPage() {
  const router = useRouter();

  const requests = [
    {
      id: 1,
      investor: 'BMCE Capital / Bank of Africa',
      datetime: 'Today, 7:55 AM',
      status: 'Accepted',
    },
    {
      id: 2,
      investor: 'CDG Invest',
      datetime: '10/04/2025, 7:55 AM',
      status: 'Accepted',
    },
    {
      id: 3,
      investor: 'Weego',
      datetime: '06/05/2025, 4:30 PM',
      status: 'Pending',
    },
  ];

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

  const handleEditClick = () => {
    // Redirection avec paramètre pour ouvrir le popup
    router.push('/investorspace?openRequestModal=true');
  };

  return (
    <div className="min-h-screen bg-white font-sans relative">
      {/* Top NavBar */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl z-50">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link
            href="/investorspace"
            className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition"
          >
            Companies
          </Link>
          <Link
            href="/investorspace/requests"
            className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition"
          >
            Requests
          </Link>
          <Link
            href="/investorspace/manage"
            className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition"
          >
            Manage
          </Link>
          <Link
            href="/investorspace/profile"
            className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition"
          >
            Profile
          </Link>
          <LogOut
            className="w-5 h-5 cursor-pointer hover:text-blue-300 transition"
            onClick={() => router.push('/')}
          />
        </div>
      </nav>

      {/* Requests Section */}
      <div className="p-6">
        <h1 className="text-xl font-bold text-blue-900 mb-6">Investment requests</h1>
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-blue-50 p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-start md:items-center"
            >
              <div className="mb-2 md:mb-0">
                <h2 className="text-blue-900 font-semibold text-lg">{req.investor}</h2>
                <p className="text-sm text-gray-700">Date/time: {req.datetime}</p>
                <p className={`text-sm font-medium ${getStatusColor(req.status)}`}>
                  Status: {req.status}
                </p>
              </div>
              <button
                onClick={handleEditClick}
                className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded hover:bg-blue-800 transition"
              >
                <Pencil className="w-4 h-4" /> Edit request
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
