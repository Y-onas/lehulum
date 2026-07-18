import { useEffect, useMemo, useState } from 'react';
import { Download, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { useAdminAPI } from '@/lib/api-client';
import {
  formatContactDate,
  formatContactReason,
  buildGmailComposeUrl,
  type ContactSubmissionRow,
  type ContactSubmissionStatus,
} from '@/lib/contactSubmissions';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const STATUS_OPTIONS: { value: ContactSubmissionStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
];

export default function ContactSubmissions() {
  const api = useAdminAPI();
  const [submissions, setSubmissions] = useState<ContactSubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<ContactSubmissionRow | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ContactSubmissionStatus>('new');

  useEffect(() => {
    let cancelled = false;

    async function loadSubmissions() {
      try {
        setLoading(true);
        const query = filter !== 'all' ? `?status=${filter}&limit=200` : '?limit=200';
        const response = await api.get<{ success: boolean; data: ContactSubmissionRow[] }>(
          `/contact/admin/submissions${query}`
        );
        if (!cancelled) {
          setSubmissions(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error: any) {
        if (!cancelled) {
          toast.error('Failed to load contact submissions: ' + error.message);
          setSubmissions([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadSubmissions();

    return () => {
      cancelled = true;
    };
  }, [api, filter]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return submissions;

    return submissions.filter((sub) => {
      const haystack = [
        sub.full_name,
        sub.email,
        sub.phone || '',
        sub.message,
        formatContactReason(sub.reason),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [search, submissions]);

  const openSubmission = (sub: ContactSubmissionRow) => {
    setSelected(sub);
    setNotes(sub.notes || '');
    setStatus(sub.status);
  };

  const handleSave = async () => {
    if (!selected) return;

    try {
      setSaving(true);
      const response = await api.patch<{ success: boolean; data: ContactSubmissionRow }>(
        `/contact/admin/submissions/${selected.id}`,
        { status, notes }
      );
      const updated = response.data;
      setSubmissions((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setSelected(null);
      toast.success('Submission updated');
    } catch (error: any) {
      toast.error('Failed to update submission: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      toast.error('No submissions to export');
      return;
    }

    const headers = ['Name', 'Email', 'Phone', 'Type', 'Status', 'Message', 'Notes', 'Submitted'];
    const rows = filtered.map((sub) => [
      sub.full_name,
      sub.email,
      sub.phone || '',
      formatContactReason(sub.reason),
      sub.status,
      sub.message.replace(/\n/g, ' '),
      (sub.notes || '').replace(/\n/g, ' '),
      sub.created_at,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contact-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Contact Submissions"
        subtitle="Manage website contact form submissions"
        action={
          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-medium rounded-md transition-colors"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search messages..."
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow w-full sm:max-w-xs"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">
          <Loader2 className="inline-block h-8 w-8 animate-spin mb-2" />
          <p className="text-sm">Loading submissions...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-gray-400 bg-white rounded-lg border border-gray-100">
          <Mail size={40} className="mx-auto mb-2 opacity-20" />
          <p className="text-sm">No contact submissions yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((sub) => (
            <div
              key={sub.id}
              className={`bg-white rounded-lg border p-4 transition-colors ${
                sub.status === 'new'
                  ? 'border-brand-yellow/30 bg-brand-yellow/5'
                  : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {sub.status === 'new' && (
                      <span className="w-2 h-2 bg-brand-yellow rounded-full flex-shrink-0" />
                    )}
                    <h3 className="text-[13px] font-medium text-gray-800">
                      {formatContactReason(sub.reason)}
                    </h3>
                    <StatusBadge status={sub.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-gray-500">
                    <span>{sub.full_name}</span>
                    <span>{sub.email}</span>
                    {sub.phone && <span>{sub.phone}</span>}
                    <span>{formatContactDate(sub.created_at)}</span>
                  </div>
                  <p className="text-[12px] text-gray-600 mt-2 whitespace-pre-wrap line-clamp-3">
                    {sub.message}
                  </p>
                  {sub.notes && (
                    <p className="text-[11px] text-gray-500 mt-2 italic">Note: {sub.notes}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <a
                    href={buildGmailComposeUrl(sub)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] text-brand-yellow hover:bg-brand-yellow/10 rounded-md transition-colors"
                  >
                    <Mail size={12} />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openSubmission(sub)}
                    className="px-2.5 py-1.5 text-[11px] text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected ? formatContactReason(selected.reason) : 'Submission'}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 py-2">
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <span className="font-medium text-gray-800">{selected.full_name}</span> · {selected.email}
                </p>
                {selected.phone && <p>Phone: {selected.phone}</p>}
                <p className="text-xs text-gray-500">Submitted {formatContactDate(selected.created_at)}</p>
              </div>
              <div>
                <Label className="text-xs text-gray-500">Message</Label>
                <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-md p-3 border">
                  {selected.message}
                </p>
              </div>
              <div>
                <Label htmlFor="contact-status">Status</Label>
                <select
                  id="contact-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ContactSubmissionStatus)}
                  className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-md text-sm bg-white"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="contact-notes">Internal notes</Label>
                <textarea
                  id="contact-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  placeholder="Add follow-up notes for your team..."
                  className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-md text-sm resize-y"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)} disabled={saving}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-brand-yellow hover:bg-[#E0B000] text-brand-black"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
