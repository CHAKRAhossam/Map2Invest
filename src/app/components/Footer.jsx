'use client';

export default function Footer() {
    return (
        <footer className="bg-blue-900 text-white text-center py-4">
            <p>&copy; {new Date().getFullYear()} Map2Invest. All rights reserved.</p>
        </footer>
    );
}