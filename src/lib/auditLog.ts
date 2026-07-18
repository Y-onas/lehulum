export interface AuditLogRow {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  ip_address?: string | null;
  before_data?: Record<string, unknown> | null;
  after_data?: Record<string, unknown> | null;
  created_at: string;
}

export const AUDIT_ACTION_LABELS: Record<string, { color: string; label: string }> = {
  created: { color: 'bg-brand-yellow/10 text-brand-black', label: 'Created' },
  updated: { color: 'bg-blue-50 text-blue-700', label: 'Updated' },
  deleted: { color: 'bg-red-50 text-red-700', label: 'Deleted' },
  published: { color: 'bg-purple-50 text-purple-700', label: 'Published' },
  archived: { color: 'bg-gray-50 text-gray-600', label: 'Archived' },
  uploaded: { color: 'bg-emerald-50 text-emerald-700', label: 'Uploaded' },
  submitted_for_review: { color: 'bg-amber-50 text-amber-700', label: 'Submitted' },
  added_block: { color: 'bg-indigo-50 text-indigo-700', label: 'Block Added' },
  deleted_block: { color: 'bg-red-50 text-red-700', label: 'Block Removed' },
  updated_role: { color: 'bg-blue-50 text-blue-700', label: 'Role Updated' },
  suspended: { color: 'bg-orange-50 text-orange-700', label: 'Suspended' },
  login: { color: 'bg-brand-yellow/10 text-brand-black', label: 'Login' },
  logout: { color: 'bg-gray-50 text-gray-500', label: 'Logout' },
  settings_changed: { color: 'bg-amber-50 text-amber-700', label: 'Settings' },
  user_managed: { color: 'bg-blue-50 text-blue-700', label: 'User Mgmt' },
};

export function getAuditActionLabel(action: string) {
  return (
    AUDIT_ACTION_LABELS[action] || {
      color: 'bg-gray-50 text-gray-600',
      label: action.replace(/_/g, ' '),
    }
  );
}

export function getAuditActorName(email: string) {
  const local = email.split('@')[0] || email;
  return local.replace(/[._+-]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getAuditActorInitials(email: string) {
  const name = getAuditActorName(email);
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function formatAuditDetails(entry: AuditLogRow): string {
  const after = entry.after_data || {};
  const before = entry.before_data || {};

  const title =
    (typeof after.title === 'string' && after.title) ||
    (typeof before.title === 'string' && before.title) ||
    (typeof after.name === 'string' && after.name) ||
    (typeof before.name === 'string' && before.name);

  const statusAfter = typeof after.status === 'string' ? after.status : null;
  const statusBefore = typeof before.status === 'string' ? before.status : null;

  if (title && statusAfter && statusBefore && statusAfter !== statusBefore) {
    return `${title} (${statusBefore} → ${statusAfter})`;
  }

  if (title) return title;

  if (statusAfter && statusBefore && statusAfter !== statusBefore) {
    return `${statusBefore} → ${statusAfter}`;
  }

  if (statusAfter) return `Status: ${statusAfter}`;

  if (entry.entity_id) return `ID ${entry.entity_id}`;

  return `${entry.action.replace(/_/g, ' ')} ${entry.entity_type.replace(/_/g, ' ')}`;
}

export function auditLogsToCsv(entries: AuditLogRow[]): string {
  const headers = ['Time', 'User', 'Action', 'Entity Type', 'Entity ID', 'Details', 'IP Address'];
  const rows = entries.map((entry) => [
    entry.created_at,
    entry.actor_email,
    entry.action,
    entry.entity_type,
    entry.entity_id || '',
    formatAuditDetails(entry),
    entry.ip_address || '',
  ]);

  return [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
}
