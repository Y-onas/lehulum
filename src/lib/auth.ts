/** Admin auth paths — keep Clerk sign-out redirects on the login page, not the public homepage. */
export const ADMIN_LOGIN_PATH = '/admin/login';
export const ADMIN_SSO_CALLBACK_PATH = '/admin/sso-callback';

export function adminLoginUrl(forceLogout = false) {
  return forceLogout ? `${ADMIN_LOGIN_PATH}?force_logout=true` : ADMIN_LOGIN_PATH;
}

export function adminSignOutRedirectUrl() {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${ADMIN_LOGIN_PATH}`;
  }
  return ADMIN_LOGIN_PATH;
}
