import { useState } from 'react';
import { FileCode, Edit } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { staticPages } from '@/data/demoData';

export default function StaticPages() {
  const [search, setSearch] = useState('');
  const filtered = staticPages.filter((p) =>
    !search || p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader title="Pages" subtitle="Manage static content pages" />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Page</th>
              <th className="text-left px-4 py-2.5 font-medium">Slug</th>
              <th className="text-left px-4 py-2.5 font-medium">SEO Title</th>
              <th className="text-left px-4 py-2.5 font-medium">Last Updated</th>
              <th className="text-left px-4 py-2.5 font-medium w-16"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((page) => (
              <tr key={page.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileCode size={14} className="text-gray-400" />
                    <span className="font-medium text-gray-800">{page.title}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">/{page.slug}</td>
                <td className="px-4 py-3 text-gray-500">{page.seoTitle || '-'}</td>
                <td className="px-4 py-3 text-gray-400">{page.lastUpdated}</td>
                <td className="px-4 py-3">
                  <button className="p-1 text-gray-400 hover:text-brand-yellow transition-colors">
                    <Edit size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
