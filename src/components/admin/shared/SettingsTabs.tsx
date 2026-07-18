import { useNavigate } from 'react-router';
import {
  Settings,
  Globe,
  ShieldCheck,
  PanelBottom,
  CreditCard,
} from 'lucide-react';

export const SETTINGS_TABS = [
  { label: 'Overview', path: '/admin/settings', icon: Settings },
  { label: 'Payments', path: '/admin/settings/payments', icon: CreditCard },
  { label: 'SEO', path: '/admin/settings/seo', icon: Globe },
  { label: 'Roles', path: '/admin/settings/roles', icon: ShieldCheck },
  { label: 'Footer', path: '/admin/settings/footer', icon: PanelBottom },
] as const;

export default function SettingsTabs({ activePath }: { activePath: string }) {
  const navigate = useNavigate();

  return (
    <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
      {SETTINGS_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.path === activePath;
        return (
          <button
            key={tab.path}
            type="button"
            onClick={() => navigate(tab.path)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#1a1a1a] text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Icon size={14} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
