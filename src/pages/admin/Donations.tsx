import { useState } from 'react';
import { Download, Mail } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { donations } from '@/data/demoData';
import StatusBadge from '@/components/admin/shared/StatusBadge';

export default function Donations() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = donations.filter((d) => {
    const matchesSearch = !search || d.donorName.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || d.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Campaign Donations"
        subtitle="Track campaign-specific donations"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-medium rounded-md transition-colors">
            <Download size={14} />
            <span>Export</span>
          </button>
        }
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
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Donor</th>
              <th className="text-left px-4 py-2.5 font-medium">Amount</th>
              <th className="text-left px-4 py-2.5 font-medium">Campaign</th>
              <th className="text-left px-4 py-2.5 font-medium">Status</th>
              <th className="text-left px-4 py-2.5 font-medium">Method</th>
              <th className="text-left px-4 py-2.5 font-medium">Date</th>
              <th className="text-left px-4 py-2.5 font-medium w-16"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{d.donorName}</div>
                  <div className="text-[11px] text-gray-400">{d.donorEmail}</div>
                </td>
                <td className="px-4 py-3 font-semibold text-gray-800">${d.amount}</td>
                <td className="px-4 py-3 text-gray-600">{d.campaignName || 'General'}</td>
                <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                <td className="px-4 py-3 text-gray-500">{d.paymentMethod}</td>
                <td className="px-4 py-3 text-gray-400">{d.createdAt}</td>
                <td className="px-4 py-3">
                  {!d.thanked && d.status === 'completed' && (
                    <button className="p-1 text-gray-400 hover:text-brand-yellow transition-colors" title="Send thank you">
                      <Mail size={13} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
