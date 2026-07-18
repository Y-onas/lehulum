import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { useAdminAPI } from '@/lib/api-client';
import {
  donationTypeLabel,
  formatPaymentAmount,
  formatPaymentDate,
  paymentDonorName,
  paymentTargetLabel,
  type AdminPaymentRow,
} from '@/lib/payments/admin';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const PAGE_SIZE = 50;

export default function Payments() {
  const api = useAdminAPI();
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<AdminPaymentRow | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    let cancelled = false;

    async function loadPayments() {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String((page - 1) * PAGE_SIZE),
        });
        if (filter !== 'all') params.set('status', filter);

        const response = await api.get<{
          success: boolean;
          data: { items: AdminPaymentRow[]; total: number };
        }>(`/payments/manage?${params.toString()}`);
        if (!cancelled) {
          setPayments(Array.isArray(response.data?.items) ? response.data.items : []);
          setTotal(response.data?.total ?? 0);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Failed to load payment records');
          setPayments([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPayments();

    return () => {
      cancelled = true;
    };
  }, [api, filter, page]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return payments;

    return payments.filter((payment) => {
      const haystack = [
        payment.tx_ref,
        paymentDonorName(payment),
        payment.donor_email,
        payment.message,
        paymentTargetLabel(payment),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [payments, search]);

  const failedCount = payments.filter((p) => p.status === 'failed').length;

  const pageLabel = useMemo(() => {
    if (total === 0) return 'No records';
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, total);
    return `${start}-${end} of ${total}`;
  }, [page, total]);

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader title="Payment Records" subtitle="Donor checkout details and Chapa transactions" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search donor, email, reference..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          <option value="success">Success</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {failedCount > 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg mb-4">
          <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
          <span className="text-[12px] text-red-700">
            {failedCount} failed payment(s) require attention
          </span>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin" />
            Loading payment records...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-500">No payment records found.</div>
        ) : (
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                <th className="text-left px-4 py-2.5 font-medium">Reference</th>
                <th className="text-left px-4 py-2.5 font-medium">Donor</th>
                <th className="text-left px-4 py-2.5 font-medium">Type</th>
                <th className="text-left px-4 py-2.5 font-medium">Amount</th>
                <th className="text-left px-4 py-2.5 font-medium">Status</th>
                <th className="text-left px-4 py-2.5 font-medium">Date</th>
                <th className="text-right px-4 py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <tr key={payment.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-[11px] text-gray-600">{payment.tx_ref}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{paymentDonorName(payment)}</div>
                    <div className="text-[11px] text-gray-400">{payment.donor_email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    <div>{donationTypeLabel(payment.donation_type)}</div>
                    <div className="text-[11px] text-gray-400 truncate max-w-[180px]">
                      {paymentTargetLabel(payment)}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    {formatPaymentAmount(payment)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {formatPaymentDate(payment.paid_at || payment.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(payment)}
                      className="px-2.5 py-1 text-[11px] font-medium text-gray-600 border border-gray-200 rounded-md hover:bg-white hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && totalPages > 1 && (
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
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>Payment details</DialogTitle>
              </DialogHeader>
              <dl className="grid grid-cols-[120px_1fr] gap-3 text-[12px]">
                <dt className="text-gray-500">Reference</dt>
                <dd className="font-mono text-gray-800">{selected.tx_ref}</dd>
                <dt className="text-gray-500">Donor</dt>
                <dd className="text-gray-800">{paymentDonorName(selected)}</dd>
                <dt className="text-gray-500">Email</dt>
                <dd className="text-gray-800">{selected.donor_email}</dd>
                <dt className="text-gray-500">Amount</dt>
                <dd className="text-gray-800">{formatPaymentAmount(selected)}</dd>
                <dt className="text-gray-500">Type</dt>
                <dd className="text-gray-800">{paymentTargetLabel(selected)}</dd>
                <dt className="text-gray-500">Status</dt>
                <dd>
                  <StatusBadge status={selected.status} />
                </dd>
                <dt className="text-gray-500">Submitted</dt>
                <dd className="text-gray-800">{formatPaymentDate(selected.created_at)}</dd>
                <dt className="text-gray-500">Paid</dt>
                <dd className="text-gray-800">{formatPaymentDate(selected.paid_at)}</dd>
                <dt className="text-gray-500">Message</dt>
                <dd className="text-gray-800 whitespace-pre-wrap">
                  {selected.message?.trim() || '—'}
                </dd>
              </dl>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
