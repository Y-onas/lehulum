const SESSION_STARTED_KEY = 'lehulum_admin_session_started';

/** Default: 8 hours. Override with VITE_ADMIN_SESSION_HOURS (e.g. 6 or 8). */
export function getAdminSessionMaxMs(): number {
  const hours = Number(import.meta.env.VITE_ADMIN_SESSION_HOURS);
  const resolved = Number.isFinite(hours) && hours > 0 ? hours : 8;
  return resolved * 60 * 60 * 1000;
}

export function startAdminSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_STARTED_KEY, String(Date.now()));
}

export function getAdminSessionStartedAt(): number | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION_STARTED_KEY);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function isAdminSessionExpired(): boolean {
  const started = getAdminSessionStartedAt();
  if (!started) return false;
  return Date.now() - started >= getAdminSessionMaxMs();
}

export function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_STARTED_KEY);
}

export function getAdminSessionHours(): number {
  return getAdminSessionMaxMs() / (60 * 60 * 1000);
}
