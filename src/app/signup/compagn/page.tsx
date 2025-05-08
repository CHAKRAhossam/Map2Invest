'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaBuilding,
  FaPhone,
  FaMapMarkerAlt,
  FaIndustry,
  FaAlignLeft,
  FaImage
} from 'react-icons/fa';

export default function CompanySignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    registrationNumber: '',
    phone: '',
    location: '',
    sector: '',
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
    const { name, registrationNumber, phone, location, sector, description, profile } = formData;

    if (!name || !registrationNumber || !phone || !location || !sector || !description || !profile) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^\d+$/.test(registrationNumber)) {
      setError('Registration number must contain only digits.');
      return;
    }

    setError('');
    console.log('Form data:', formData);
    // TODO: send data to backend
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Image Section */}
      <div className="md:w-1/2 hidden md:flex items-center justify-center p-6">
        <img
          src="/assets/assets/image1.png"
          alt="Company"
          className="w-full max-h-[600px] object-contain"
        />
      </div>

      {/* Right Form Section */}
      <div className="md:w-1/2 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <h2 className="text-xl font-bold text-blue-900 mb-6">Company Information</h2>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center border rounded-md px-3">
              <FaBuilding className="text-gray-500 mr-2" />
              <input
                id="name"
                type="text"
                placeholder="Full name"
                value={formData.name}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              />
            </div>

            <div className="flex items-center border rounded-md px-3">
              <FaBuilding className="text-gray-500 mr-2" />
              <input
                id="registrationNumber"
                type="text"
                placeholder="Company registration number"
                value={formData.registrationNumber}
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
              <FaIndustry className="text-gray-500 mr-2" />
              <select
                id="sector"
                value={formData.sector}
                onChange={handleChange}
                className="w-full py-2 bg-transparent focus:outline-none"
              >
                <option value="">Select sector</option>
                <option value="Technology">Technology</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Education">Education</option>
                <option value="Transport">Transport</option>
                <option value="Construction">Construction</option>
                <option value="Tourism">Tourism</option>
                <option value="Agriculture">Agriculture</option>
                <option value="Retail">Retail</option>
                <option value="Legal">Legal</option>
              </select>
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
