// app/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
      <div className="flex justify-center items-center min-h-screen">
        <SignIn appearance={{
          elements: {
            formButtonPrimary: "bg-blue-600 hover:bg-blue-700 text-white",
            socialButtonsBlockButton: "border border-gray-300 hover:bg-gray-100"
          }
        }} />
      </div>
  );
}