import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, useUser, useClerk } from '@clerk/clerk-react';
import { adminLoginUrl, adminSignOutRedirectUrl } from '@/lib/auth';
import { clearStoredAdminAccess } from '@/lib/adminAccess';
import {
  clearAdminSession,
  getAdminSessionStartedAt,
  isAdminSessionExpired,
  startAdminSession,
} from '@/lib/adminSession';
import { getAdminAuthToken } from '@/lib/adminAuthToken';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
}

export default function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function checkAccess() {
      if (!isLoaded) return;

      if (!user) {
        console.log('[ProtectedRoute] No user, redirecting to login');
        clearAdminSession();
        navigate('/admin/login');
        return;
      }

      if (getAdminSessionStartedAt() && isAdminSessionExpired()) {
        console.log('[ProtectedRoute] Admin session expired, signing out');
        clearAdminSession();
        clearStoredAdminAccess();
        await signOut({ redirectUrl: `${adminSignOutRedirectUrl()}?expired=1` });
        return;
      }

      console.log('[ProtectedRoute] User loaded:', user.id, user.primaryEmailAddress?.emailAddress);

      try {
        // Check if user has admin access in the backend
        const apiUrl = import.meta.env.VITE_API_URL || '/api';
        console.log('[ProtectedRoute] Calling API:', `${apiUrl}/admin/me`);
        console.log('[ProtectedRoute] With Clerk User ID:', user.id);
        
        const token = await getAdminAuthToken(getToken);
        if (!token) {
          throw new Error('Failed to obtain authentication token');
        }

        const response = await fetch(`${apiUrl}/admin/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log('[ProtectedRoute] API Response status:', response.status);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          console.error('[ProtectedRoute] API Error:', errorData);
          
          if (response.status === 401) {
            clearAdminSession();
            clearStoredAdminAccess();
            await signOut({ redirectUrl: `${adminSignOutRedirectUrl()}?expired=1` });
            return;
          }

          if (response.status === 403) {
            setError(errorData?.error || 'You do not have admin access. Contact the super admin to grant you access.');
            setIsAuthorized(false);
            return;
          }
          throw new Error('Failed to verify admin access');
        }

        const data = await response.json();
        console.log('[ProtectedRoute] API Success:', data);
        const admin = data.admin;

        // Check if user has required role
        if (requiredRoles && requiredRoles.length > 0) {
          if (!requiredRoles.includes(admin.role_id)) {
            console.log('[ProtectedRoute] Role check failed. Required:', requiredRoles, 'Has:', admin.role_id);
            setError(`Access denied. Required role: ${requiredRoles.join(' or ')}`);
            setIsAuthorized(false);
            return;
          }
        }

        console.log('[ProtectedRoute] ✅ User authorized');
        if (!getAdminSessionStartedAt()) {
          startAdminSession();
        }
        localStorage.setItem('lehulum_admin_access', JSON.stringify(admin));
        window.dispatchEvent(new Event('lehulum-admin-access-updated'));
        setIsAuthorized(true);
      } catch (err) {
        console.error('[ProtectedRoute] Authorization error:', err);
        clearStoredAdminAccess();
        setError('Failed to verify admin access. Please try again.');
        setIsAuthorized(false);
      }
    }

    checkAccess();
  }, [user, isLoaded, navigate, requiredRoles, getToken, signOut]);

  // Loading state
  if (!isLoaded || isAuthorized === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#F5C400] mb-4"></div>
          <p className="text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Not authorized
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Access Denied</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/')}
              className="w-full px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
            >
              Return to Homepage
            </button>
            <button
              onClick={() => {
                window.location.href = adminLoginUrl(true);
              }}
              className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Sign in with different account
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-6">
            If you believe this is an error, contact your administrator at{' '}
            <a href={`mailto:${import.meta.env.VITE_SUPER_ADMIN_EMAIL}`} className="text-[#F5C400] hover:underline">
              {import.meta.env.VITE_SUPER_ADMIN_EMAIL}
            </a>
          </p>
        </div>
      </div>
    );
  }

  // Authorized - render children
  return <>{children}</>;
}
