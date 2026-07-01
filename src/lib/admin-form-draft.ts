const STORAGE_PREFIX = 'lehulum-admin-draft:';

export interface StoredAdminDraft<T> {
  savedAt: string;
  data: T;
}

export function adminDraftId(scope: string, id?: string | null): string {
  return `${scope}:${id && id !== 'new' ? id : 'new'}`;
}

export function readAdminFormDraft<T>(draftId: string): StoredAdminDraft<T> | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + draftId);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAdminDraft<T>;
  } catch {
    return null;
  }
}

export function writeAdminFormDraft<T>(draftId: string, data: T): string {
  const savedAt = new Date().toISOString();
  const payload: StoredAdminDraft<T> = { savedAt, data };
  localStorage.setItem(STORAGE_PREFIX + draftId, JSON.stringify(payload));
  return savedAt;
}

export function removeAdminFormDraft(draftId: string): void {
  localStorage.removeItem(STORAGE_PREFIX + draftId);
}

export function hasAdminFormDraft(draftId: string): boolean {
  return localStorage.getItem(STORAGE_PREFIX + draftId) !== null;
}

export function draftsMatch(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
