import { SignUp } from "@clerk/nextjs";

export default function Page() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">
                        Create an account
                    </h2>
                </div>
                <SignUp
                    appearance={{
                        elements: {
                            formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-white',
                            footerActionLink: 'text-blue-600 hover:text-blue-800'
                        }
                    }}
                    signInUrl="/sign-in"
                    afterSignUpUrl="/role-selection" // Redirect to role selection after sign-up
                />
            </div>
        </div>
    );
}