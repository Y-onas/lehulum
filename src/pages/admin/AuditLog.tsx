import { useState } from 'react';
import { Download } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { auditLog } from '@/data/demoData';

const actionLabels: Record<string, { color: string; label: string }> = {
  created: { color: 'bg-brand-yellow/10 text-brand-black', label: 'Created' },
  updated: { color: 'bg-blue-50 text-blue-700', label: 'Updated' },
  deleted: { color: 'bg-red-50 text-red-700', label: 'Deleted' },
  published: { color: 'bg-purple-50 text-purple-700', label: 'Published' },
  archived: { color: 'bg-gray-50 text-gray-600', label: 'Archived' },
  login: { color: 'bg-brand-yellow/10 text-brand-black', label: 'Login' },
  logout: { color: 'bg-gray-50 text-gray-500', label: 'Logout' },
  settings_changed: { color: 'bg-amber-50 text-amber-700', label: 'Settings' },
  user_managed: { color: 'bg-blue-50 text-blue-700', label: 'User Mgmt' },
};

export default function AuditLog() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const filtered = auditLog.filter((entry) => {
    const matchesSearch = !search || entry.userName.toLowerCase().includes(search.toLowerCase()) || entry.details.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === 'all' || entry.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Audit Log"
        subtitle="Complete activity history — non-editable"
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
          placeholder="Search by user or action..."
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        >
          <option value="all">All Actions</option>
          <option value="created">Created</option>
          <option value="updated">Updated</option>
          <option value="deleted">Deleted</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
          <option value="login">Login</option>
          <option value="logout">Logout</option>
          <option value="settings_changed">Settings</option>
        </select>
      </div>
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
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
            {filtered.map((entry) => {
              const actionInfo = actionLabels[entry.action] || { color: 'bg-gray-50 text-gray-600', label: entry.action };
              return (
                <tr key={entry.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-gray-500">
                          {entry.userName.split(' ').map((n) => n[0]).join('')}
                        </span>
                      </div>
                      <span className="font-medium text-gray-800">{entry.userName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${actionInfo.color}`}>
                      {actionInfo.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{entry.entityType}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{entry.details}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-gray-400">{entry.ipAddress}</td>
                  <td className="px-4 py-3 text-gray-400">{entry.createdAt}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
