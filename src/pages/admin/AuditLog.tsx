import { useEffect, useMemo, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import { useAdminAPI } from '@/lib/api-client';
import { timeAgo } from '@/lib/format';
import {
  auditLogsToCsv,
  formatAuditDetails,
  getAuditActionLabel,
  getAuditActorInitials,
  getAuditActorName,
  type AuditLogRow,
} from '@/lib/auditLog';

const ACTION_FILTER_OPTIONS = [
  { value: 'all', label: 'All Actions' },
  { value: 'created', label: 'Created' },
  { value: 'updated', label: 'Updated' },
  { value: 'deleted', label: 'Deleted' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
  { value: 'uploaded', label: 'Uploaded' },
  { value: 'submitted_for_review', label: 'Submitted for Review' },
];

export default function AuditLog() {
  const api = useAdminAPI();
  const [entries, setEntries] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 50 });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    async function loadEntries() {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
        });
        if (actionFilter !== 'all') params.set('action', actionFilter);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const response = await api.get<{
          success: boolean;
          data: AuditLogRow[];
          pagination: { total: number; totalPages: number; limit: number; page: number };
        }>(`/audit-logs?${params.toString()}`);

        if (cancelled) return;

        setEntries(Array.isArray(response.data) ? response.data : []);
        if (response.pagination) {
          setPagination((prev) => ({
            ...prev,
            total: response.pagination.total,
            totalPages: Math.max(1, response.pagination.totalPages),
            limit: response.pagination.limit,
          }));
        }
      } catch (error: unknown) {
        if (cancelled) return;
        toast.error(error instanceof Error ? error.message : 'Failed to load audit log');
        setEntries([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadEntries();

    return () => {
      cancelled = true;
    };
  }, [api, page, pagination.limit, actionFilter, debouncedSearch]);

  const pageLabel = useMemo(() => {
    if (pagination.total === 0) return 'No entries';
    const start = (page - 1) * pagination.limit + 1;
    const end = Math.min(page * pagination.limit, pagination.total);
    return `${start}-${end} of ${pagination.total}`;
  }, [page, pagination.limit, pagination.total]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const allRows: AuditLogRow[] = [];
      const limit = 100;
      let exportPage = 1;
      let totalPages = 1;

      while (exportPage <= totalPages) {
        const params = new URLSearchParams({
          page: String(exportPage),
          limit: String(limit),
        });
        if (actionFilter !== 'all') params.set('action', actionFilter);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const response = await api.get<{
          success: boolean;
          data: AuditLogRow[];
          pagination: { total: number; totalPages: number; limit: number; page: number };
        }>(`/audit-logs?${params.toString()}`);

        const rows = Array.isArray(response.data) ? response.data : [];
        allRows.push(...rows);
        totalPages = Math.max(1, response.pagination?.totalPages ?? 1);
        exportPage += 1;
      }

      if (allRows.length === 0) {
        toast.error('Nothing to export for the current filters.');
        return;
      }

      const blob = new Blob([auditLogsToCsv(allRows)], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${allRows.length} entries`);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Audit Log"
        subtitle="Complete activity history — non-editable"
        action={
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || loading}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-medium rounded-md transition-colors disabled:opacity-60"
          >
            {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            <span>{exporting ? 'Exporting...' : 'Export'}</span>
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by user, entity, or action..."
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          {ACTION_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-gray-400" size={28} />
          </div>
        ) : (
          <>
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400">
                  <th className="text-left px-4 py-2.5 font-medium">User</th>
                  <th className="text-left px-4 py-2.5 font-medium">Action</th>
                  <th className="text-left px-4 py-2.5 font-medium">Entity</th>
                  <th className="text-left px-4 py-2.5 font-medium">Details</th>
                  <th className="text-left px-4 py-2.5 font-medium">IP Address</th>
                  <th className="text-left px-4 py-2.5 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const actionInfo = getAuditActionLabel(entry.action);
                  const actorName = getAuditActorName(entry.actor_email);
                  const details = formatAuditDetails(entry);

                  return (
                    <tr
                      key={entry.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-[9px] font-bold text-gray-500">
                              {getAuditActorInitials(entry.actor_email)}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-800 truncate">{actorName}</div>
                            <div className="text-[10px] text-gray-400 truncate">{entry.actor_email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${actionInfo.color}`}
                        >
                          {actionInfo.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 capitalize">
                        {entry.entity_type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate" title={details}>
                        {details}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-gray-400">
                        {entry.ip_address || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-400" title={entry.created_at}>
                        {timeAgo(entry.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {entries.length === 0 && (
              <div className="py-12 text-center text-[12px] text-gray-400">
                No audit entries match your filters yet.
              </div>
            )}
          </>
        )}
      </div>

      {!loading && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-[12px] text-gray-500">
          <span>{pageLabel}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
              disabled={page >= pagination.totalPages}
              className="px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
