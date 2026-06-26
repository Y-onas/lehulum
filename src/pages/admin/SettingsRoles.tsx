import { Check, X } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SettingsTabs from '@/components/admin/shared/SettingsTabs';
import { rolePermissions } from '@/data/demoData';

export default function SettingsRoles() {
  return (
    <div className="p-4 lg:p-6 max-w-5xl">
      <PageHeader title="Role Permissions" subtitle="Configure user roles and permissions" />
      <SettingsTabs activePath="/admin/settings/roles" />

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
                    {Object.entries(actions as Record<string, boolean>).map(([action, value]) => (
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
