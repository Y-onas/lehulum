import { useNavigate } from 'react-router';
import { ShieldCheck, Settings, Globe, PanelBottom, Check, X } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { rolePermissions } from '@/data/demoData';

export default function SettingsRoles() {
  const navigate = useNavigate();

  return (
    <div className="p-4 lg:p-6 max-w-5xl">
      <PageHeader title="Role Permissions" subtitle="Configure user roles and permissions" />
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { label: 'Overview', path: '/admin/settings', icon: <Settings size={14} /> },
          { label: 'SEO', path: '/admin/settings/seo', icon: <Globe size={14} /> },
          { label: 'Roles', path: '/admin/settings/roles', icon: <ShieldCheck size={14} />, active: true },
          { label: 'Footer', path: '/admin/settings/footer', icon: <PanelBottom size={14} /> },
        ].map((tab) => (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${tab.active ? 'bg-[#1a1a1a] text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {rolePermissions.map((rp) => (
        <div key={rp.role} className="bg-white rounded-lg border border-gray-100 mb-4 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-[13px] font-semibold text-gray-800 capitalize">{rp.role.replace('_', ' ')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400">
                  <th className="text-left px-4 py-2 font-medium">Permission</th>
                  {Object.keys(rp.permissions.content).map((action) => (
                    <th key={action} className="text-center px-3 py-2 font-medium capitalize">{action}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(rp.permissions).map(([category, actions]) => (
                  <tr key={category} className="border-b border-gray-50">
                    <td className="px-4 py-2.5 font-medium text-gray-700 capitalize">{category}</td>
                    {Object.entries(actions).map(([action, value]) => (
                      <td key={action} className="text-center px-3 py-2.5">
                        {value ? (
                          <Check size={14} className="text-brand-yellow mx-auto" />
                        ) : (
                          <X size={14} className="text-gray-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
