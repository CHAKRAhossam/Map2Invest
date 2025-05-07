'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaEnvelope, FaLock } from 'react-icons/fa';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    setError('');
    // ✅ Redirection vers /companyspace au lieu de /company/companydashboard
    router.push('/companyspace');
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center items-center bg-cover bg-center px-4"
      style={{ backgroundImage: "url('/assets/assets/image1.png')" }}
    >
      <div className="bg-white bg-opacity-80 backdrop-blur-sm p-6 rounded-lg w-full max-w-sm shadow-lg">
        <h2 className="text-center text-2xl font-bold text-blue-900 mb-6">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaEnvelope className="text-gray-500 mr-2" />
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full py-2 focus:outline-none bg-transparent"
              required
            />
          </div>
          <div className="flex items-center border border-gray-300 rounded-md px-3">
            <FaLock className="text-gray-500 mr-2" />
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full py-2 focus:outline-none bg-transparent"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full bg-blue-900 text-white py-2 rounded-md hover:bg-blue-800 transition"
          >
            Login
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link href="#" className="text-sm text-blue-800 hover:underline">
            Forgot password?
          </Link>
        </div>
        <div className="mt-2 text-center text-sm">
          Need an account?{' '}
          <Link href="/signup" className="text-blue-800 hover:underline">
            Sign up here
          </Link>
        </div>
      </div>
    </div>
  );
}
