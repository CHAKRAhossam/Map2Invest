'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    document.documentElement.classList.add('scroll-smooth');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-md z-10">
        <h1 className="text-xl font-bold text-blue-900">Map2Invest</h1>
        <div className="space-x-4">
          <button
            onClick={() => router.push('/login')}
            className="text-blue-900 font-medium hover:underline transition duration-300"
          >
            Login
          </button>
          <button
            onClick={() => router.push('/signup')}
            className="text-white bg-blue-900 hover:bg-blue-800 px-4 py-1 rounded-full transition duration-300"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="relative bg-cover bg-center min-h-[95vh] flex items-center justify-between text-white px-6"
        style={{ backgroundImage: "url('/assets/image.1')" }}
      >
        <div className="absolute inset-0 bg-blue-900/60 z-0" />
        <div className="z-10 w-1/2 max-w-2xl text-left">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-white">
            Grow Your Business with the Right Investment Partner
          </h1>
          <p className="text-lg md:text-xl text-gray-100 mb-6">
            Discover and connect with nearby companies and trusted investors in real-time.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-white text-blue-900 font-semibold py-2 px-6 rounded-full hover:bg-gray-100 transition"
          >
            Learn More
          </button>
        </div>
        <div className="z-10 w-1/2">
          <img src="/assets/assets/image1.png" alt="Hero Visual" className="w-full h-auto" />
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl"
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold text-blue-900 mb-4">What is Map2Invest?</h2>
            <p className="text-gray-700">
              Map2Invest is a smart geolocation platform that helps investors and businesses find each other based on location, needs, and growth potential. Whether you're an entrepreneur or investor, this is your place to connect and grow.
            </p>
          </div>
        </div>
      )}

      {/* Features Section */}
      <section className="grid md:grid-cols-3 gap-8 px-8 py-16 text-center bg-gray-100">
        <div className="transition-transform duration-300 hover:-translate-y-1">
          <h4 className="text-lg font-bold text-blue-900 mb-2">Risk? Paid</h4>
          <p className="text-gray-700">Minimize risk by connecting with verified, credible partners in your industry.</p>
        </div>
        <div className="transition-transform duration-300 hover:-translate-y-1">
          <h4 className="text-lg font-bold text-blue-900 mb-2">All-in-one? Done</h4>
          <p className="text-gray-700">Location, funding, and engagement — all in one intuitive platform.</p>
        </div>
        <div className="transition-transform duration-300 hover:-translate-y-1">
          <h4 className="text-lg font-bold text-blue-900 mb-2">Confidence? Checked</h4>
          <p className="text-gray-700">Build trust with location-verified companies and investors.</p>
        </div>
      </section>

      {/* Description Section */}
      <section className="bg-white text-center py-16 px-6">
        <h3 className="text-3xl font-bold text-blue-900 mb-6">Why Map2Invest?</h3>
        <p className="text-gray-700 max-w-4xl mx-auto text-lg">
          Map2Invest is your gateway to strategic growth. We use location-based intelligence to connect you with the right investment or business opportunity. Empower your journey by accessing the network that makes ambition meet action.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-blue-900 text-white text-center py-4">
        <p>&copy; {new Date().getFullYear()} Map2Invest. All rights reserved.</p>
      </footer>
    </div>
  );
}