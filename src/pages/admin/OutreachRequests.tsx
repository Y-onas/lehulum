import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { outreachRequests } from '@/data/demoData';
import StatusBadge from '@/components/admin/shared/StatusBadge';

export default function OutreachRequests() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = outreachRequests.filter((r) => {
    const matchesSearch = !search || r.organization.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || r.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader title="Outreach Requests" subtitle="Manage partnership and outreach inquiries" />
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search organizations..."
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="declined">Declined</option>
        </select>
      </div>
      <div className="space-y-2">
        {filtered.map((req) => (
          <div key={req.id} className="bg-white rounded-lg border border-gray-100 p-4 hover:border-gray-200 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[13px] font-medium text-gray-800">{req.organization}</h3>
                  <StatusBadge status={req.status} />
                </div>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-500">
                  <span>{req.contactName}</span>
                  <span>{req.contactEmail}</span>
                  <span className="capitalize bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">{req.requestType}</span>
                </div>
                {req.notes && (
                  <p className="text-[12px] text-gray-600 mt-2">{req.notes}</p>
                )}
                {req.followUpDate && (
                  <p className="text-[11px] text-amber-600 mt-1">Follow-up: {req.followUpDate}</p>
                )}
              </div>
              <button className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-brand-yellow hover:bg-brand-yellow/10 rounded-md transition-colors flex-shrink-0">
                <span>View</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
