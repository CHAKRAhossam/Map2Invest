'use client';

import { useState } from 'react';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    // Afficher le popup au lieu d’envoyer les données
    setShowPopup(true);
  };

  const handleRoleSelect = (role: 'compagn' | 'investor') => {
    // Redirige selon le rôle choisi
    router.push(`/signup/${role}`);
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{ backgroundImage: "url('/assets/assets/image2.png')" }}
    >
      <div className="bg-white/80 p-6 rounded-xl w-full max-w-md shadow-lg backdrop-blur-md">
        <h2 className="text-2xl font-bold text-blue-900 text-center mb-6">Sign up an account</h2>
        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaUser className="text-gray-500 mr-2" />
            <input
              id="firstName"
              type="text"
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full py-2 focus:outline-none bg-transparent"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaUser className="text-gray-500 mr-2" />
            <input
              id="lastName"
              type="text"
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full py-2 focus:outline-none bg-transparent"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaEnvelope className="text-gray-500 mr-2" />
            <input
              id="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full py-2 focus:outline-none bg-transparent"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaLock className="text-gray-500 mr-2" />
            <input
              id="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full py-2 focus:outline-none bg-transparent"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="bg-blue-900 text-white px-8 py-2 rounded-md hover:bg-blue-800 transition"
            >
              Sign Up
            </button>
          </div>
        </form>
      </div>

      {showPopup && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-[#dbe1ed] p-6 rounded-xl w-[90%] max-w-sm text-center shadow-lg">
            <h2 className="text-lg font-semibold text-blue-900 mb-4">
              Before you jump in, choose your status.
            </h2>
            <button
              onClick={() => handleRoleSelect('compagn')}
              className="bg-blue-900 text-white w-full py-2 rounded-md mb-3"
            >
              Compagn
            </button>
            <button
              onClick={() => handleRoleSelect('investor')}
              className="bg-blue-900 text-white w-full py-2 rounded-md"
            >
              Investor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
