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

function formatGmailReplyDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/** Gmail-style quoted reply: blank area to type, original message below. */
function buildReplyBody(sub: ContactSubmissionRow): string {
  const quoted = sub.message
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');

  const when = formatGmailReplyDate(sub.created_at);
  const author = `${sub.full_name} <${sub.email}>`;

  return `\n\n\n\nOn ${when}, ${author} wrote:\n\n${quoted}`;
}

export function buildContactReplySubject(sub: ContactSubmissionRow): string {
  return `Re: ${formatContactReason(sub.reason)}`;
}

/** Opens Gmail compose directly — avoids broken Windows mailto handlers. */
export function buildGmailComposeUrl(sub: ContactSubmissionRow): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: sub.email,
    su: buildContactReplySubject(sub),
    body: buildReplyBody(sub),
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
