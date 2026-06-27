import { useSignIn, useClerk, useUser } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import {
  ADMIN_LOGIN_PATH,
  ADMIN_SSO_CALLBACK_PATH,
  adminLoginUrl,
  adminSignOutRedirectUrl,
} from '@/lib/auth';
import { clearAdminSession } from '@/lib/adminSession';
import { getAdminSessionHours } from '@/lib/adminSession';
import OptimizedImage from '@/components/shared/OptimizedImage';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function AdminLoginCustom() {
  const { signOut } = useClerk();
  const { signIn, isLoaded: signInLoaded } = useSignIn();
  const { isSignedIn, isLoaded: userLoaded } = useUser();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const forceLogout = searchParams.get('force_logout') === 'true';
  const sessionExpired = searchParams.get('expired') === '1';
  const isLoaded = signInLoaded && userLoaded;

  useEffect(() => {
    if (!isLoaded) return;

    if ((forceLogout || sessionExpired) && isSignedIn) {
      clearAdminSession();
      void signOut({ redirectUrl: `${adminSignOutRedirectUrl()}?${sessionExpired ? 'expired=1' : 'force_logout=true'}` });
      return;
    }

    if (forceLogout && !isSignedIn) {
      navigate(ADMIN_LOGIN_PATH, { replace: true });
    }
  }, [forceLogout, sessionExpired, isSignedIn, isLoaded, signOut, navigate]);

  useEffect(() => {
    if (isLoaded && isSignedIn && !forceLogout && !sessionExpired) {
      navigate('/admin');
    }
  }, [isSignedIn, isLoaded, forceLogout, sessionExpired, navigate]);

  const handleGoogleSignIn = async () => {
    if (!signInLoaded || !signIn) return;

    setLoading(true);
    setError('');

    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: `${window.location.origin}${ADMIN_SSO_CALLBACK_PATH}`,
        redirectUrlComplete: '/admin',
      });
    } catch {
      setError('Could not start Google sign-in. Please try again.');
      setLoading(false);
    }
  };

  if ((forceLogout || sessionExpired) && (!isLoaded || isSignedIn)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-[#F5C400] mb-4" />
          <p className="text-gray-600">Signing out...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="bg-gradient-to-br from-[#0a3d2a] via-[#1a1a1a] to-[#000000] text-white p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-[#FFD700] rounded-full flex items-center justify-center overflow-hidden">
              <OptimizedImage src="/images/logo image only.png" alt="Lehulum" width={128} className="w-full h-full object-cover scale-150" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Lehulum</h1>
              <p className="text-sm text-gray-400">Admin</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#F5C400]/10 border border-[#F5C400]/30 rounded-full px-4 py-2 mb-8">
            <div className="w-2 h-2 bg-[#F5C400] rounded-full animate-pulse" />
            <span className="text-sm text-[#F5C400]">Admin Console</span>
          </div>

          <h2 className="text-4xl font-bold mb-4">
            Welcome back to <span className="text-[#F5C400]">Lehulum</span> Admin Panel.
          </h2>
          <p className="text-gray-400 text-lg mb-8 max-w-md">
            Sign in with the Google account that matches your granted admin email. No passwords are stored or shared.
          </p>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <svg className="w-4 h-4 text-[#F5C400]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Google sign-in only — access is granted by email, not by password
          </div>
        </div>

        <div className="text-sm text-gray-500">© 2026 Lehulum. All rights reserved.</div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to Lehulum Admin</h2>
            {sessionExpired && (
              <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Your admin session expired after {getAdminSessionHours()} hours. Please sign in again.
              </p>
            )}
            <p className="text-gray-600 text-sm mb-8">
              Use the Google account for the email your super admin granted access to.
            </p>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={!signInLoaded || loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white hover:border-[#F5C400] hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <GoogleIcon />
              <span className="font-medium text-gray-800">
                {loading ? 'Redirecting to Google...' : 'Continue with Google'}
              </span>
            </button>

            {error && (
              <p className="mt-4 text-sm text-red-600 text-center">{error}</p>
            )}
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-center text-xs text-gray-500">
              Authorized personnel only. All activity is monitored and logged.
            </p>

            <div className="text-center">
              <Link
                to={adminLoginUrl(true)}
                className="text-xs text-[#F5C400] hover:text-[#E0B000] underline"
              >
                Sign in with a different account
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
            <span>Built</span>
            <span className="text-2xl text-gray-400 drop-shadow-md">♡</span>
            <span>by</span>
            <span className="font-semibold text-gray-600">Yonas</span>
          </div>
        </div>
      </div>
    </div>
  );
}
