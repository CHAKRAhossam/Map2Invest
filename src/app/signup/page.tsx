'use client';

import { useState } from 'react';
import { FaUser, FaEnvelope, FaLock, FaGithub } from 'react-icons/fa';
import { BsFacebook } from 'react-icons/bs';
import { FcGoogle } from 'react-icons/fc';
import { useRouter } from 'next/navigation';
import { registerUser } from '@/services/userService';
import Link from 'next/link';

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
  const [socialLoading, setSocialLoading] = useState('');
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
        role: role.toUpperCase()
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

  const handleSocialLogin = async (provider) => {
    try {
      setSocialLoading(provider);
      console.log(`Logging in with ${provider}...`);
      
      // Here you would implement the actual social login logic
      // This is a placeholder for the actual implementation
      
      // Simulate a delay for demonstration purposes
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // After successful authentication, you would typically:
      // 1. Show the role selection popup or directly assign a default role
      setShowPopup(true);
      
    } catch (error) {
      console.error(`${provider} login error:`, error);
      setError(`Failed to login with ${provider}. Please try again.`);
    } finally {
      setSocialLoading('');
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center bg-cover bg-center px-4"
      style={{  backgroundImage: "url('/assets/assets/image2.png')",
                backgroundPosition: 'center',
                backgroundSize: 'cover'
            }}
    >
      <div className="bg-white bg-opacity-90 backdrop-blur-md p-8 rounded-xl w-full max-w-md shadow-xl">
        <h2 className="text-3xl font-bold text-blue-900 text-center mb-6">Create Account</h2>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-md text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center border border-gray-300 rounded-lg px-3 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <FaUser className="text-gray-500 mr-2" />
            <input
              id="firstName"
              type="text"
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
              className="w-full py-3 focus:outline-none bg-transparent text-black"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-lg px-3 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <FaUser className="text-gray-500 mr-2" />
            <input
              id="lastName"
              type="text"
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
              className="w-full py-3 focus:outline-none bg-transparent text-black"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-lg px-3 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <FaEnvelope className="text-gray-500 mr-2" />
            <input
              id="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full py-3 focus:outline-none bg-transparent text-black"
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-lg px-3 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
            <FaLock className="text-gray-500 mr-2" />
            <input
              id="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full py-3 focus:outline-none bg-transparent text-black"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              className="bg-blue-900 text-white px-8 py-3 rounded-lg hover:bg-blue-800 transition-all duration-300 w-full font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Sign Up'}
            </button>
          </div>
        </form>

          {/* Social Login Section */}
          <div className="mt-2 mb-4">
            <p className="text-center text-gray-600 mb-3">Continue with</p>
            <div className="flex justify-center space-x-8">
              <button
                onClick={() => handleSocialLogin('google')}
                disabled={socialLoading !== ''}
                className="flex items-center justify-center hover:opacity-80 transition-all duration-150"
                aria-label="Continue with Google"
              >
                {socialLoading === 'google' ? (
                  <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <FcGoogle className="text-2xl" />
                )}
              </button>
              
              <button
                onClick={() => handleSocialLogin('facebook')}
                disabled={socialLoading !== ''}
                className="flex items-center justify-center hover:opacity-80 transition-all duration-150"
                aria-label="Continue with Facebook"
              >
                {socialLoading === 'facebook' ? (
                  <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <BsFacebook className="text-2xl text-blue-600" />
                )}
              </button>
              
              <button
                onClick={() => handleSocialLogin('github')}
                disabled={socialLoading !== ''}
                className="flex items-center justify-center hover:opacity-80 transition-all duration-150"
                aria-label="Continue with github"
              >
                {socialLoading === 'github' ? (
                  <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <FaGithub className="text-2xl text-black" />
                )}
              </button>
            </div>
          </div>

        <div className="text-center text-gray-600 mt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Log in
          </Link>
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-[#dbe1ed] p-8 rounded-xl w-[90%] max-w-sm text-center shadow-xl animate-scaleIn">
            <h2 className="text-xl font-semibold text-blue-900 mb-6">
              Before you jump in, choose your status
            </h2>
            <div className="space-y-4">
              <button
                onClick={() => handleRoleSelect('entreprise')}
                className="bg-blue-900 text-white w-full py-3 rounded-lg hover:bg-blue-800 transition-all duration-300 font-medium flex items-center justify-center"
                disabled={loading}
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                <span>Company</span>
              </button>
              <button
                onClick={() => handleRoleSelect('investisseur')}
                className="bg-blue-900 text-white w-full py-3 rounded-lg hover:bg-blue-800 transition-all duration-300 font-medium flex items-center justify-center"
                disabled={loading}
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                <span>Investor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}