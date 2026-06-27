import { clearAdminSession } from '@/lib/adminSession';

export interface AdminAccess {
  id: string;
  email: string;
  name: string;
  role_id: string;
  role_name?: string;
  status?: string;
  permissions?: string[];
}

const STORAGE_KEY = 'lehulum_admin_access';

export function getStoredAdminAccess(): AdminAccess | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminAccess;
  } catch {
    return null;
  }
}

export function clearStoredAdminAccess() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  clearAdminSession();
}

export function hasAdminPermission(
  required: string | string[],
  access: AdminAccess | null = getStoredAdminAccess()
): boolean {
  if (!access) return false;
  if (access.role_id === 'super_admin') return true;

  const permissions = access.permissions || [];
  const needed = Array.isArray(required) ? required : [required];
  return needed.some((permission) => permissions.includes(permission));
}

export function hasAnyAdminPermission(
  required: string[],
  access: AdminAccess | null = getStoredAdminAccess()
): boolean {
  return hasAdminPermission(required, access);
}
