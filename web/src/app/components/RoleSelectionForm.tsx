'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';
import { userService } from '@/services/userService';
import { authService } from '@/services/authService';

export default function RoleSelectionForm() {
    const [selectedRole, setSelectedRole] = useState('INVESTISSEUR');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [setupStatus, setSetupStatus] = useState('initializing'); // State for tracking setup process
    const router = useRouter();
    const { userId, getToken, isLoaded } = useAuth();
    const { user } = useUser();

    // Store auth data and ensure user exists in backend when component mounts
    useEffect(() => {
        if (isLoaded && userId && user) {
            const setupAuth = async () => {
                try {
                    setIsLoading(true);
                    setSetupStatus('getting_token');
                    const token = await getToken();

                    if (!token) {
                        throw new Error('Failed to get authentication token');
                    }

                    // Store the token and userId in localStorage
                    authService.setAuthData(token, userId);
                    setSetupStatus('stored_token');

                    // Get user information from Clerk
                    const primaryEmail = user.primaryEmailAddress?.emailAddress;
                    const firstName = user.firstName;
                    const lastName = user.lastName;

                    if (!primaryEmail) {
                        throw new Error('No primary email found for user');
                    }
                    setSetupStatus('found_email');

                    // Ensure the user exists in our backend with all available information
                    setSetupStatus('registering_user');
                    await authService.ensureUserExists(
                        userId,
                        token,
                        primaryEmail,
                        firstName,
                        lastName
                    );

                    setSetupStatus('setup_complete');
                } catch (err) {
                    console.error('Error setting up authentication:', err);
                    setError(`Setup error: ${err.message || 'Unknown error'}`);
                    setSetupStatus('setup_failed');
                } finally {
                    setIsLoading(false);
                }
            };

            setupAuth();
        } else if (isLoaded) {
            setIsLoading(false);
            if (!userId) {
                setError('Not authenticated. Please sign in first.');
            }
        }
    }, [isLoaded, userId, getToken, user]);

    const handleRoleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            // Verify authentication
            if (!userId) {
                throw new Error('User not authenticated');
            }

            const token = await getToken();
            if (!token) {
                throw new Error('Failed to get authentication token');
            }

            // Call the service to set the role
            await userService.setUserRole(selectedRole, userId, token);

            // Redirect based on role
            if (selectedRole === 'INVESTISSEUR') {
                router.push('/signup/entreprise');
            } else {
                router.push('/signup/investisseur');
            }

        } catch (err) {
            console.error('Role selection failed:', err);
            setError(err.message || 'An unknown error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderDebugInfo = () => {
        if (!error) return null;

        return (
            <div className="mt-4 p-4 bg-gray-100 rounded-md text-xs">
                <h3 className="font-bold mb-2">Debug Information:</h3>
                <p>User ID: {userId || 'Not available'}</p>
                <p>Email: {user?.primaryEmailAddress?.emailAddress || 'Not available'}</p>
                <p>First Name: {user?.firstName || 'Not available'}</p>
                <p>Last Name: {user?.lastName || 'Not available'}</p>
                <p>Setup Status: {setupStatus}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-2 text-blue-600 hover:text-blue-800"
                >
                    Retry
                </button>
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <svg className="animate-spin h-10 w-10 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-gray-600">Initializing your account... {setupStatus}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-center">Select Your Role</h2>

            <form onSubmit={handleRoleSubmit} className="space-y-6">
                <div className="space-y-4">
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                            type="radio"
                            className="h-5 w-5 text-blue-600"
                            checked={selectedRole === 'INVESTISSEUR'}
                            onChange={() => setSelectedRole('INVESTISSEUR')}
                        />
                        <span className="text-gray-700">I'm an Investor</span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                            type="radio"
                            className="h-5 w-5 text-blue-600"
                            checked={selectedRole === 'ENTREPRISE'}
                            onChange={() => setSelectedRole('ENTREPRISE')}
                        />
                        <span className="text-gray-700">I'm a Business</span>
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                        isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {isSubmitting ? 'Processing...' : 'Continue'}
                </button>
            </form>
        </div>
    );
}