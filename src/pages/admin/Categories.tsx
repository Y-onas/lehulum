import { useState } from 'react';
import { FolderTree, Plus } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { categories } from '@/data/demoData';

export default function Categories() {
  const [search, setSearch] = useState('');
  const filtered = categories.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader
        title="Categories"
        subtitle="Additional content categorization with hierarchical support"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors">
            <Plus size={14} />
            <span>Add category</span>
          </button>
        }
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Category</th>
              <th className="text-left px-4 py-2.5 font-medium">Slug</th>
              <th className="text-left px-4 py-2.5 font-medium">Parent</th>
              <th className="text-left px-4 py-2.5 font-medium">Order</th>
              <th className="text-left px-4 py-2.5 font-medium">Articles</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((cat) => (
              <tr key={cat.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FolderTree size={14} className="text-gray-400" />
                    <span className="font-medium text-gray-800">{cat.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{cat.slug}</td>
                <td className="px-4 py-3 text-gray-500">{cat.parentId ? categories.find((c) => c.id === cat.parentId)?.name || '-' : '-'}</td>
                <td className="px-4 py-3 text-gray-500">{cat.sortOrder}</td>
                <td className="px-4 py-3">
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[11px]">{cat.articleCount}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
