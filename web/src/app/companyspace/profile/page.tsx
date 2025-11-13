'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

export default function CompanyProfilePage() {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: '',
    companyName: 'Company',
    registrationNumber: '123456789',
    phone: '+212123456789',
    location: 'Casablanca, Morocco',
    sector: 'Technology',
    description: 'A leading company in the tech industry.',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'email' && value && !value.includes('@')) return;
    if (name === 'phone' && value && !/^[\d+]*$/.test(value)) return;
    setFormData({ ...formData, [name]: value });
  };

  const toggleEdit = () => {
    setIsEditing(!isEditing);
  };

  const handleDelete = () => {
    setShowConfirm(true);
  };

  const confirmDelete = () => {
    setShowConfirm(false);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-white font-sans relative">
      {/* Navbar */}
      <nav className="bg-blue-900 shadow-md px-6 py-4 flex items-center justify-between text-white font-semibold rounded-b-xl">
        <div className="text-2xl font-bold tracking-wide">Map2Invest</div>
        <div className="flex gap-4 text-sm items-center">
          <Link href="/companyspace" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Investors</Link>
          <Link href="/companyspace/offers" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Offers</Link>
          <Link href="/companyspace/manage" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Manage</Link>
          <Link href="/companyspace/profile" className="cursor-pointer px-3 py-1 rounded hover:bg-white hover:text-blue-900 transition">Profile</Link>
          <LogOut className="w-5 h-5 cursor-pointer hover:text-blue-300 transition" onClick={() => router.push('/')} />
        </div>
      </nav>

      {/* Profile Content */}
      <div className="max-w-6xl mx-auto mt-10 px-4">
        <div className="flex justify-center mb-6">
          <div className="relative w-32 h-32 rounded-full bg-gray-200 overflow-hidden">
            <Image src="/assets/profile-pic.png" alt="Profile" fill className="object-cover" />
            <div className="absolute bottom-1 right-1 bg-blue-500 p-1 rounded-full">
              <Pencil className="text-white w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Info */}
          <div className="bg-[#EDF4FC] p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-blue-900 text-lg">Personal Information</h2>
              <button onClick={toggleEdit} className="text-blue-600 font-medium">Edit</button>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
                <input id="firstName" name="firstName" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.firstName} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
                <input id="lastName" name="lastName" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.lastName} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                <input id="email" name="email" type="email" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.email} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                <input id="password" name="password" type="password" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.password} onChange={handleChange} />
              </div>
            </div>
          </div>

          {/* Company Info */}
          <div className="bg-[#EDF4FC] p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-blue-900 text-lg">Company Information</h2>
              <button onClick={toggleEdit} className="text-blue-600 font-medium">Edit</button>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">Company Name</label>
                <input id="companyName" name="companyName" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.companyName} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="registrationNumber" className="block text-sm font-medium text-gray-700">Registration Number</label>
                <input id="registrationNumber" name="registrationNumber" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.registrationNumber} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
                <input id="phone" name="phone" type="tel" pattern="[0-9]+" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.phone} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
                <select id="location" name="location" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.location} onChange={handleChange}>
                  <option>Casablanca, Morocco</option>
                  <option>Rabat, Morocco</option>
                  <option>Marrakech, Morocco</option>
                  <option>Fès, Morocco</option>
                  <option>Tangier, Morocco</option>
                  <option>Agadir, Morocco</option>
                  <option>Oujda, Morocco</option>
                  <option>Laâyoune, Morocco</option>
                  <option>Dakhla, Morocco</option>
                </select>
              </div>
              <div>
                <label htmlFor="sector" className="block text-sm font-medium text-gray-700">Business Sector</label>
                <select id="sector" name="sector" className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.sector} onChange={handleChange}>
                  <option>Technology</option>
                  <option>Finance</option>
                  <option>Healthcare</option>
                  <option>Education</option>
                  <option>Construction</option>
                  <option>Agriculture</option>
                  <option>Retail</option>
                  <option>Energy</option>
                  <option>Real Estate</option>
                </select>
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                <textarea id="description" name="description" rows={3} className="w-full border px-3 py-2 rounded-md" disabled={!isEditing} value={formData.description} onChange={handleChange} />
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <button onClick={toggleEdit} className="bg-blue-900 hover:bg-blue-800 text-white px-6 py-2 rounded-md flex items-center gap-2">
            <Pencil className="w-4 h-4" /> {isEditing ? 'Save' : 'Edit'}
          </button>
          <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Delete Account
          </button>
        </div>

        {/* Confirmation Modal */}
        {showConfirm && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg text-center">
              <p className="text-lg font-semibold mb-4">Are you sure you want to delete your account?</p>
              <div className="flex justify-center gap-4">
                <button onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md">
                  Yes, delete
                </button>
                <button onClick={() => setShowConfirm(false)} className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md">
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
