import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react';

export default function AdminSsoCallback() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#F5C400] mb-4" />
        <p className="text-gray-600">Completing Google sign-in...</p>
        <AuthenticateWithRedirectCallback
          signInForceRedirectUrl="/admin"
          signUpForceRedirectUrl="/admin"
        />
      </div>
    </div>
  );
}
