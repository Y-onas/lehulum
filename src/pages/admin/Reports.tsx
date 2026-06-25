import { useState } from 'react';
import { ClipboardList, Download, MapPin } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import { reports } from '@/data/demoData';

export default function Reports() {
  const [search, setSearch] = useState('');

  const filtered = reports.filter((r) =>
    !search || r.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Reports"
        subtitle="Publish field reports and mission updates"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors">
            <ClipboardList size={14} />
            <span>New report</span>
          </button>
        }
      />
      <SearchFilter search={search} onSearch={setSearch} />
      <div className="space-y-3">
        {filtered.map((report) => (
          <div key={report.id} className="bg-white rounded-lg border border-gray-100 p-4 hover:border-gray-200 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-[13px] font-medium text-gray-800">{report.title}</h3>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-semibold ${report.status === 'published' ? 'bg-brand-yellow/10 text-brand-black' : 'bg-gray-100 text-gray-500'}`}>
                    {report.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-400">
                  <span className="flex items-center gap-1"><MapPin size={10} />{report.location}</span>
                  <span>{report.createdAt}</span>
                </div>
                <p className="text-[12px] text-gray-500 mt-2">{report.summary}</p>
                <div className="flex gap-4 mt-3">
                  {report.impactMetrics.map((m) => (
                    <div key={m.label} className="text-center">
                      <div className="text-[14px] font-bold text-gray-800">{m.value}</div>
                      <div className="text-[9px] text-gray-400 uppercase">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <button className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 rounded-md text-[11px] text-gray-500 hover:bg-gray-50 transition-colors">
                <Download size={12} />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
