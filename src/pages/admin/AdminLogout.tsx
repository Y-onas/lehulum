import { useEffect } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { adminSignOutRedirectUrl } from '@/lib/auth';

export default function AdminLogout() {
  const { signOut } = useClerk();

  useEffect(() => {
    void signOut({ redirectUrl: adminSignOutRedirectUrl() });
  }, [signOut]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#F5C400] mb-4"></div>
        <p className="text-gray-600">Signing out...</p>
      </div>
    </div>
  );
}
