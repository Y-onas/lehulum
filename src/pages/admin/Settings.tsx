import { useState } from 'react';
import { Save } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SettingsTabs from '@/components/admin/shared/SettingsTabs';
import { siteSettings } from '@/data/demoData';

export default function Settings() {
  const [settings, setSettings] = useState(siteSettings);

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader title="Settings" subtitle="System configuration hub" />
      <SettingsTabs activePath="/admin/settings" />

      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-5">
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Site Name</label>
          <input
            type="text"
            value={settings.siteName}
            onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Tagline</label>
          <input
            type="text"
            value={settings.tagline}
            onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Contact Email</label>
          <input
            type="email"
            value={settings.contactEmail}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Contact Phone</label>
          <input
            type="tel"
            value={settings.contactPhone}
            onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Social Media Links</label>
          {settings.socialLinks.map((link, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <span className="px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-md text-[12px] text-gray-500 capitalize w-28">{link.platform}</span>
              <input
                type="url"
                value={link.url}
                onChange={(e) => {
                  const next = [...settings.socialLinks];
                  next[i].url = e.target.value;
                  setSettings({ ...settings, socialLinks: next });
                }}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Timezone</label>
          <select
            value={settings.timezone}
            onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
            className="px-3 py-2 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          >
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern Time (ET)</option>
            <option value="America/Chicago">Central Time (CT)</option>
            <option value="America/Denver">Mountain Time (MT)</option>
            <option value="America/Los_Angeles">Pacific Time (PT)</option>
            <option value="Europe/London">London (GMT)</option>
            <option value="Europe/Paris">Paris (CET)</option>
            <option value="Africa/Nairobi">Nairobi (EAT)</option>
          </select>
        </div>
        <div className="pt-3 border-t border-gray-100">
          <button className="flex items-center gap-1.5 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors">
            <Save size={14} />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
}
