'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaUserTie,
  FaPhone,
  FaMapMarkerAlt,
  FaHandshake,
  FaMoneyBillWave,
  FaAlignLeft,
  FaImage
} from 'react-icons/fa';

export default function InvestorSignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    type: '',
    budget: '',
    description: '',
    profile: null as File | null,
  });

  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { id, value, files } = e.target as HTMLInputElement;
    if (id === 'profile' && files) {
      setFormData({ ...formData, profile: files[0] });
    } else {
      setFormData({ ...formData, [id]: value });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, phone, location, type, budget, description, profile } = formData;

    if (!name || !phone || !location || !type || !budget || !description || !profile) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^\d+$/.test(budget)) {
      setError('Budget must be a number.');
      return;
    }

    setError('');
    console.log('Investor data submitted:', formData);
    // TODO: envoyer au backend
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

            <div className="flex items-center border rounded-md px-3">
              <FaMapMarkerAlt className="text-gray-500 mr-2" />
              <select
                id="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              >
                <option value="">Select a city</option>
                <option value="Casablanca">Casablanca</option>
                <option value="Rabat">Rabat</option>
                <option value="Marrakech">Marrakech</option>
                <option value="Fès">Fès</option>
                <option value="Tanger">Tanger</option>
                <option value="Agadir">Agadir</option>
                <option value="Oujda">Oujda</option>
                <option value="Tétouan">Tétouan</option>
                <option value="Laâyoune">Laâyoune</option>
              </select>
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
