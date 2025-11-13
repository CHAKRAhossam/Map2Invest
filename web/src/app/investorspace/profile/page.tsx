'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

export default function InvestorProfilePage() {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: '',
    organisationName: 'CDG Invest',
    phone: '+2125234455',
    location: 'Casablanca, Morocco',
    type: 'Private Equity & Venture Capital',
    budget: '2000000',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email' && value && !value.includes('@')) return;
    if (name === 'phone' && value && !/^\d*$/.test(value)) return;
    if (name === 'budget' && value && !/^\d*$/.test(value)) return;
    setFormData({ ...formData, [name]: value });
  };

  const toggleEdit = () => setIsEditing(!isEditing);
  const handleDelete = () => setShowConfirm(true);
  const confirmDelete = () => {
    setShowConfirm(false);
    router.push('/');
  };

  const locationOptions = [
    'Casablanca, Morocco', 'Rabat, Morocco', 'Marrakech, Morocco',
    'Tangier, Morocco', 'Agadir, Morocco', 'Fès, Morocco', 'Oujda, Morocco'
  ];

  const typeOptions = [
    'Private Equity & Venture Capital', 'Angel Investor',
    'Corporate Venture Capital', 'Family Office',
    'Impact Investor', 'Government Fund', 'Accelerator / Incubator'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white font-sans animate-fadeIn">
      {/* Navbar */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl sticky top-0 z-10">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          {['Companies', 'Requests', 'Manage', 'Profile'].map((text, i) => (
            <Link
              key={text}
              href={`/investorspace${text !== 'Profile' ? `/${text.toLowerCase()}` : '/profile'}`}
              className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition duration-300"
            >
              {text}
            </Link>
          ))}
          <LogOut
            className="w-5 h-5 cursor-pointer hover:text-blue-300 transition duration-200"
            onClick={() => router.push('/')}
          />
        </div>
      </nav>

      {/* Profile Content */}
      <div className="max-w-6xl mx-auto mt-10 px-4 space-y-10">
        <div className="flex justify-center">
          <div className="relative w-32 h-32 rounded-full bg-gray-200 overflow-hidden shadow-md transform hover:scale-105 transition duration-300">
            <Image src="/assets/profile-pic.png" alt="Profile" fill className="object-cover" />
            <div className="absolute bottom-1 right-1 bg-blue-500 hover:bg-blue-700 p-1 rounded-full transition">
              <Pencil className="text-white w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <div className="bg-[#EDF4FC] p-6 rounded-xl shadow-md hover:shadow-xl transition duration-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-blue-900 text-lg">Personal Information</h2>
              <button onClick={toggleEdit} className="text-blue-600 font-medium hover:underline transition">Edit</button>
            </div>
            <div className="space-y-3">
              {['firstName', 'lastName', 'email', 'password'].map((field) => (
                <div key={field}>
                  <label htmlFor={field} className="block text-sm font-medium text-gray-700 capitalize">{field.replace('Name', ' Name')}</label>
                  <input
                    id={field}
                    name={field}
                    type={field === 'password' ? 'password' : 'text'}
                    className={`w-full border px-3 py-2 rounded-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      !isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                    }`}
                    disabled={!isEditing}
                    value={formData[field]}
                    onChange={handleChange}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Investor Info */}
          <div className="bg-[#EDF4FC] p-6 rounded-xl shadow-md hover:shadow-xl transition duration-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-blue-900 text-lg">Investor Information</h2>
              <button onClick={toggleEdit} className="text-blue-600 font-medium hover:underline transition">Edit</button>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Full name or Organisation name', name: 'organisationName' },
                { label: 'Phone number', name: 'phone' },
              ].map(({ label, name }) => (
                <div key={name}>
                  <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
                  <input
                    id={name}
                    name={name}
                    className={`w-full border px-3 py-2 rounded-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      !isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                    }`}
                    disabled={!isEditing}
                    value={formData[name]}
                    onChange={handleChange}
                  />
                </div>
              ))}
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
                <select
                  id="location"
                  name="location"
                  className={`w-full border px-3 py-2 rounded-md transition focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    !isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                  }`}
                  disabled={!isEditing}
                  value={formData.location}
                  onChange={handleChange}
                >
                  {locationOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type of investor</label>
                <select
                  id="type"
                  name="type"
                  className={`w-full border px-3 py-2 rounded-md transition focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                    !isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                  }`}
                  disabled={!isEditing}
                  value={formData.type}
                  onChange={handleChange}
                >
                  {typeOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700">Budget</label>
                <div className="relative">
                  <input
                    id="budget"
                    name="budget"
                    type="number"
                    className={`w-full border px-3 py-2 rounded-md pr-14 transition focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                      !isEditing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                    }`}
                    disabled={!isEditing}
                    value={formData.budget}
                    onChange={handleChange}
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600">DHS</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={toggleEdit}
            className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded-md flex items-center gap-2 transition transform hover:scale-105"
          >
            <Pencil className="w-4 h-4" /> {isEditing ? 'Save' : 'Edit'}
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md flex items-center gap-2 transition transform hover:scale-105"
          >
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>

        {/* Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg text-center animate-fadeIn">
              <p className="text-lg font-semibold mb-4">Are you sure you want to delete your account?</p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={confirmDelete}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition"
                >
                  Yes, delete
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
