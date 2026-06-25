import { useState } from 'react';
import { useNavigate } from 'react-router';
import { PanelBottom, Settings, Globe, ShieldCheck, Save, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { footerSettings } from '@/data/demoData';

export default function SettingsFooter() {
  const navigate = useNavigate();
  const [footer, setFooter] = useState(footerSettings);

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader title="Footer Settings" subtitle="Manage website footer content" />
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { label: 'Overview', path: '/admin/settings', icon: <Settings size={14} /> },
          { label: 'SEO', path: '/admin/settings/seo', icon: <Globe size={14} /> },
          { label: 'Roles', path: '/admin/settings/roles', icon: <ShieldCheck size={14} /> },
          { label: 'Footer', path: '/admin/settings/footer', icon: <PanelBottom size={14} />, active: true },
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
      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-5">
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Footer Text</label>
          <textarea
            value={footer.footerText}
            onChange={(e) => setFooter({ ...footer, footerText: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow resize-y"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Copyright Text</label>
          <input
            type="text"
            value={footer.copyrightText}
            onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-medium text-gray-700">Quick Links</label>
            <button
              onClick={() => setFooter({ ...footer, quickLinks: [...footer.quickLinks, { label: '', url: '' }] })}
              className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000]"
            >
              <Plus size={12} />
              <span>Add</span>
            </button>
          </div>
          {footer.quickLinks.map((link, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...footer.quickLinks];
                  next[i].label = e.target.value;
                  setFooter({ ...footer, quickLinks: next });
                }}
                placeholder="Label"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
              <input
                type="text"
                value={link.url}
                onChange={(e) => {
                  const next = [...footer.quickLinks];
                  next[i].url = e.target.value;
                  setFooter({ ...footer, quickLinks: next });
                }}
                placeholder="URL"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
              <button
                onClick={() => {
                  const next = footer.quickLinks.filter((_, idx) => idx !== i);
                  setFooter({ ...footer, quickLinks: next });
                }}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[12px] font-medium text-gray-700">Legal Links</label>
            <button
              onClick={() => setFooter({ ...footer, legalLinks: [...footer.legalLinks, { label: '', url: '' }] })}
              className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000]"
            >
              <Plus size={12} />
              <span>Add</span>
            </button>
          </div>
          {footer.legalLinks.map((link, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...footer.legalLinks];
                  next[i].label = e.target.value;
                  setFooter({ ...footer, legalLinks: next });
                }}
                placeholder="Label"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
              <input
                type="text"
                value={link.url}
                onChange={(e) => {
                  const next = [...footer.legalLinks];
                  next[i].url = e.target.value;
                  setFooter({ ...footer, legalLinks: next });
                }}
                placeholder="URL"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
              <button
                onClick={() => {
                  const next = footer.legalLinks.filter((_, idx) => idx !== i);
                  setFooter({ ...footer, legalLinks: next });
                }}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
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
