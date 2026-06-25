import { useState } from 'react';
import { Download, AlertTriangle } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { paymentRecords } from '@/data/demoData';
import StatusBadge from '@/components/admin/shared/StatusBadge';

export default function Payments() {
  const [search, setSearch] = useState('');
  const filtered = paymentRecords.filter((p) =>
    !search || p.transactionId.toLowerCase().includes(search.toLowerCase()) || p.donorName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Payment Records"
        subtitle="Financial transaction logs"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-medium rounded-md transition-colors">
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        }
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search transactions..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      {/* Failed payments alert */}
      {paymentRecords.some((p) => p.status === 'failed') && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg mb-4">
          <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
          <span className="text-[12px] text-red-700">
            {paymentRecords.filter((p) => p.status === 'failed').length} failed payment(s) require attention
          </span>
        </div>
      )}
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Transaction ID</th>
              <th className="text-left px-4 py-2.5 font-medium">Gateway</th>
              <th className="text-left px-4 py-2.5 font-medium">Amount</th>
              <th className="text-left px-4 py-2.5 font-medium">Status</th>
              <th className="text-left px-4 py-2.5 font-medium">Method</th>
              <th className="text-left px-4 py-2.5 font-medium">Donor</th>
              <th className="text-left px-4 py-2.5 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-[11px] text-gray-600">{p.transactionId}</td>
                <td className="px-4 py-3 text-gray-600">{p.gateway}</td>
                <td className="px-4 py-3 font-semibold text-gray-800">${p.amount}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3 text-gray-500">{p.paymentMethod}</td>
                <td className="px-4 py-3 text-gray-600">{p.donorName}</td>
                <td className="px-4 py-3 text-gray-400">{p.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
