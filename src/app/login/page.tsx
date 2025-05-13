'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  FaEnvelope, 
  FaLock,
  FaArrowRight,
  FaGithub
} from 'react-icons/fa';
import { 
  FcGoogle 
} from 'react-icons/fc';
import { 
  BsFacebook 
} from 'react-icons/bs';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Client-side validation
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required.');
      setIsLoading(false);
      return;
    }

    try {
      // Call the backend login endpoint
      const response = await fetch('http://localhost:8080/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const userData = await response.json();
      
      // Store user data in session/local storage
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Redirect based on user role
      if (userData.role === 'INVESTISSEUR') {
        router.push('/investorspace');
      } else if (userData.role === 'ENTREPRISE') {
        router.push('/companyspace');
      } else {
        // Default redirect if role is not recognized
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: string) => {
    setSocialLoading(provider);
    try {
      // Here you would implement OAuth flow for the selected provider
      console.log(`Logging in with ${provider}`);
      
      // Simulating OAuth authentication process
      // In a real implementation, you'd redirect to OAuth provider
      // and handle the callback
      setTimeout(() => {
        // After successful authentication, redirect user
        // This is just a placeholder for demonstration
        router.push('/'); // Or appropriate redirect based on role
      }, 1500);
      
    } catch (err: any) {
      setError(`${provider} login failed. Please try again.`);
    } finally {
      setTimeout(() => setSocialLoading(''), 1500);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center bg-cover bg-center px-4"
      style={{ 
        backgroundImage: "url('/assets/assets/image1.png')",
        backgroundPosition: 'center',
        backgroundSize: 'cover'
      }}
    >
      <div className="bg-white bg-opacity-90 backdrop-blur-md p-8 rounded-xl w-full max-w-md shadow-xl">
        <h2 className="text-center text-3xl font-bold text-blue-900 mb-8">Welcome Back</h2>
        
        
        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col space-y-1">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</label>
            <div className="flex items-center border border-gray-300 rounded-lg px-4 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all duration-200">
              <FaEnvelope className="text-gray-500 mr-2" />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full py-3 focus:outline-none bg-transparent text-black"
                required
              />
            </div>
          </div>
          
          <div className="flex flex-col space-y-1">
            <div className="flex justify-between">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
              <Link href="#" className="text-sm text-blue-600 hover:text-blue-800 transition-colors">
                Forgot password?
              </Link>
            </div>
            <div className="flex items-center border border-gray-300 rounded-lg px-4 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all duration-200">
              <FaLock className="text-gray-500 mr-2" />
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-3 focus:outline-none bg-transparent text-black"
                required
              />
            </div>
          </div>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}
          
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
          
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-900 text-white py-3 rounded-lg hover:bg-blue-800 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Log In</span>
                <FaArrowRight />
              </>
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center text-gray-600">
          Don't have an account?{' '}
          <Link href="/signup" className="text-blue-600 font-medium hover:text-blue-800 transition-colors">
            Sign up here
          </Link>
        </div>
      </div>
      
      {/* Copyright/Footer Section */}
      <div className="mt-8 text-white text-sm text-center">
        © {new Date().getFullYear()} Your Company. All rights reserved.
      </div>
    </div>
  );
}