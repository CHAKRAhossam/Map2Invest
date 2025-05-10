'use client';

import { useState } from 'react';
import { FaUser, FaEnvelope, FaLock } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/services/userService'; // Import the service

export default function SignupPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Form validation
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    
    // Show role selection popup
    setShowPopup(true);
  };

  const handleRoleSelect = async (role) => {
    try {
      setLoading(true);
      
      // Prepare user data for backend
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: role.toUpperCase() // Convert to uppercase if backend expects it that way
      };
      
      console.log('Registering user with data:', userData);
      
      // Call the registration endpoint
      const response = await registerUser(userData);
      console.log('Registration response:', response);

      // Store the user ID in localStorage
      if (response && response.id) {
        localStorage.setItem('userId', response.id);
        console.log('User ID stored in localStorage:', response.id);
      } else {
        console.error('No user ID received from the server');
      }
      
      // Handle successful registration
      console.log('User registered successfully:', response);
      
      // Redirect to the appropriate page based on role
      const redirectPath = `/signup/${role.toLowerCase()}`;
      console.log('Redirecting to:', redirectPath);
      router.push(redirectPath);
      
    } catch (error) {
      // Handle registration errors
      console.error('Registration error:', error);
      
      // Check if we have a specific error message from the backend
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      
      // Close the popup to show the error
      setShowPopup(false);
    } finally {
      setLoading(false);
    }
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
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Sign Up'}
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
              onClick={() => handleRoleSelect('entreprise')}
              className="bg-blue-900 text-white w-full py-2 rounded-md mb-3"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Company'}
            </button>
            <button
              onClick={() => handleRoleSelect('investisseur')}
              className="bg-blue-900 text-white w-full py-2 rounded-md"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Investor'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}