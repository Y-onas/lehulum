import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Globe, Settings, ShieldCheck, PanelBottom, Save } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { seoSettings } from '@/data/demoData';

export default function SettingsSEO() {
  const navigate = useNavigate();
  const [seo, setSeo] = useState(seoSettings);

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader title="SEO Settings" subtitle="Search engine optimization configuration" />
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { label: 'Overview', path: '/admin/settings', icon: <Settings size={14} /> },
          { label: 'SEO', path: '/admin/settings/seo', icon: <Globe size={14} />, active: true },
          { label: 'Roles', path: '/admin/settings/roles', icon: <ShieldCheck size={14} /> },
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
      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-5">
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Default Meta Title</label>
          <input
            type="text"
            value={seo.defaultMetaTitle}
            onChange={(e) => setSeo({ ...seo, defaultMetaTitle: e.target.value })}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Default Meta Description</label>
          <textarea
            value={seo.defaultMetaDescription}
            onChange={(e) => setSeo({ ...seo, defaultMetaDescription: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow resize-y"
          />
          <p className="text-[11px] text-gray-400 mt-1">Recommended: 150-160 characters</p>
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Google Analytics ID</label>
          <input
            type="text"
            value={seo.googleAnalyticsId}
            onChange={(e) => setSeo({ ...seo, googleAnalyticsId: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Verification Codes</label>
          {seo.verificationCodes.map((vc, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <span className="px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-md text-[12px] text-gray-500 capitalize w-28">{vc.platform}</span>
              <input
                type="text"
                value={vc.code}
                onChange={(e) => {
                  const next = [...seo.verificationCodes];
                  next[i].code = e.target.value;
                  setSeo({ ...seo, verificationCodes: next });
                }}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
              />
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
