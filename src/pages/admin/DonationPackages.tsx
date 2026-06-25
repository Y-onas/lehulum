import { useState } from 'react';
import { Plus, Edit3 } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { donationPackages } from '@/data/demoData';

export default function DonationPackages() {
  const [search, setSearch] = useState('');
  const filtered = donationPackages.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-5xl">
      <PageHeader
        title="Donation Packages"
        subtitle="Manage donation tiers and packages"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors">
            <Plus size={14} />
            <span>Create package</span>
          </button>
        }
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search packages..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((pkg) => (
          <div key={pkg.id} className="bg-white rounded-lg border border-gray-100 p-4 hover:border-gray-200 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-[13px] font-medium text-gray-800">{pkg.name}</h3>
                <div className="text-[18px] font-bold text-gray-900 mt-1">
                  {pkg.amount === 0 ? 'Custom' : `$${pkg.amount}`}
                </div>
              </div>
              <button className="p-1 text-gray-400 hover:text-brand-yellow transition-colors">
                <Edit3 size={14} />
              </button>
            </div>
            <p className="text-[12px] text-gray-500 mt-2">{pkg.description}</p>
            <p className="text-[11px] text-brand-yellow mt-2 italic">{pkg.impactDescription}</p>
            <div className="flex items-center gap-2 mt-3">
              <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-semibold ${pkg.enabled ? 'bg-brand-yellow/10 text-brand-black' : 'bg-gray-50 text-gray-500'}`}>
                {pkg.enabled ? 'Enabled' : 'Disabled'}
              </span>
              {pkg.recurring && (
                <span className="text-[9px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded uppercase font-semibold">
                  Recurring
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
