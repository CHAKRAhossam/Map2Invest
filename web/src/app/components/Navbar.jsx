'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Navbar() {
    const router = useRouter();

    return (
        <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-md z-10">
            <Link href="/" className="text-xl font-bold text-blue-900">Map2Invest</Link>
            <div className="space-x-4">
                <SignedOut>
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
                </SignedOut>
                <SignedIn>
                    <UserButton />
                </SignedIn>
            </div>
        </nav>
    );
}