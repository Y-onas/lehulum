import type { GetToken } from '@clerk/types';

/** Always fetch a fresh Clerk JWT for admin API calls (avoids stale cached tokens). */
export async function getAdminAuthToken(getToken: GetToken): Promise<string | null> {
  return getToken({ skipCache: true });
}
