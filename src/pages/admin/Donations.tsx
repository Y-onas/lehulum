import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { useAdminAPI } from '@/lib/api-client';
import {
  formatPaymentAmount,
  formatPaymentDate,
  paymentDonorName,
  type AdminPaymentRow,
} from '@/lib/payments/admin';

export default function Donations() {
  const api = useAdminAPI();
  const [donations, setDonations] = useState<AdminPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;

    async function loadDonations() {
      try {
        setLoading(true);
        const params = new URLSearchParams({ limit: '200', donationType: 'campaign' });
        if (filter !== 'all') params.set('status', filter);
        const response = await api.get<{
          success: boolean;
          data: { items: AdminPaymentRow[]; total: number };
        }>(`/payments/manage?${params.toString()}`);
        if (!cancelled) {
          setDonations(Array.isArray(response.data?.items) ? response.data.items : []);
        }
      } catch (error: unknown) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Failed to load donations');
          setDonations([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadDonations();

    return () => {
      cancelled = true;
    };
  }, [api, filter]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return donations;

    return donations.filter((donation) => {
      const haystack = [
        paymentDonorName(donation),
        donation.donor_email,
        donation.message,
        donation.campaign_title,
        donation.tx_ref,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [donations, search]);

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Campaign Donations"
        subtitle="Donor details collected at checkout for campaign gifts"
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search donors..."
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          <option value="success">Success</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin" />
            Loading donations...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-500">No campaign donations yet.</div>
        ) : (
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                <th className="text-left px-4 py-2.5 font-medium">Donor</th>
                <th className="text-left px-4 py-2.5 font-medium">Amount</th>
                <th className="text-left px-4 py-2.5 font-medium">Campaign</th>
                <th className="text-left px-4 py-2.5 font-medium">Message</th>
                <th className="text-left px-4 py-2.5 font-medium">Status</th>
                <th className="text-left px-4 py-2.5 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((donation) => (
                <tr key={donation.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{paymentDonorName(donation)}</div>
                    <div className="text-[11px] text-gray-400">{donation.donor_email}</div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    {formatPaymentAmount(donation)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {donation.campaign_title || 'Campaign'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 max-w-[220px] truncate">
                    {donation.message?.trim() || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={donation.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {formatPaymentDate(donation.paid_at || donation.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
