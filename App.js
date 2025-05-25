import React from 'react';
import AppNavigation from './navigation';
import { AuthProvider } from './services/AuthContext'; // Adjust path if needed

export default function App() {
  return (
    <AuthProvider>
      <AppNavigation />
    </AuthProvider>
  );
}
