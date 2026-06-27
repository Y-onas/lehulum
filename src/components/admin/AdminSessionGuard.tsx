import { useCallback, useEffect, type ReactNode } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { clearStoredAdminAccess } from '@/lib/adminAccess';
import { adminSignOutRedirectUrl } from '@/lib/auth';
import {
  clearAdminSession,
  getAdminSessionStartedAt,
  isAdminSessionExpired,
} from '@/lib/adminSession';

type AdminSessionGuardProps = {
  children: ReactNode;
};

export default function AdminSessionGuard({ children }: AdminSessionGuardProps) {
  const { signOut } = useClerk();

  const expireSession = useCallback(async () => {
    clearAdminSession();
    clearStoredAdminAccess();
    const redirectUrl = `${adminSignOutRedirectUrl()}?expired=1`;
    await signOut({ redirectUrl });
  }, [signOut]);

  useEffect(() => {
    const checkSession = () => {
      if (getAdminSessionStartedAt() && isAdminSessionExpired()) {
        void expireSession();
      }
    };

    checkSession();
    const intervalId = window.setInterval(checkSession, 60_000);
    return () => window.clearInterval(intervalId);
  }, [expireSession]);

  return <>{children}</>;
}
