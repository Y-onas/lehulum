export type ContactSubmissionStatus = 'new' | 'in_progress' | 'resolved' | 'archived';

export interface ContactSubmissionRow {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  reason?: string | null;
  message: string;
  status: ContactSubmissionStatus;
  assigned_to?: string | null;
  assigned_to_name?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

const REASON_LABELS: Record<string, string> = {
  contact: 'General Contact',
  outreach: 'Request Outreach',
  partnership: 'Partnership',
};

export function formatContactReason(reason?: string | null) {
  if (!reason) return 'General Contact';
  return REASON_LABELS[reason] || reason;
}

export function formatContactDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString();
}
