import { useState } from 'react';
import { Image, Plus, LayoutGrid, Columns, GalleryHorizontal } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import { galleries } from '@/data/demoData';

const templateIcons = {
  grid: <LayoutGrid size={14} />,
  carousel: <GalleryHorizontal size={14} />,
  masonry: <Columns size={14} />,
};

export default function Galleries() {
  const [search, setSearch] = useState('');
  const filtered = galleries.filter((g) =>
    !search || g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Galleries"
        subtitle="Create photo galleries for articles"
        action={
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors">
            <Plus size={14} />
            <span>New gallery</span>
          </button>
        }
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search galleries..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((gallery) => (
          <div key={gallery.id} className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:border-gray-200 transition-colors">
            <div className="aspect-video bg-gray-50 flex items-center justify-center">
              <div className="grid grid-cols-3 gap-1 p-3">
                {gallery.images.slice(0, 3).map((_img, i) => (
                  <div key={i} className="aspect-square bg-gray-200 rounded flex items-center justify-center">
                    <Image size={16} className="text-gray-300" />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3">
              <h3 className="text-[12px] font-medium text-gray-800">{gallery.name}</h3>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1 text-[10px] text-gray-400">
                  {templateIcons[gallery.template]}
                  <span className="capitalize">{gallery.template}</span>
                </div>
                <span className="text-[10px] text-gray-400">{gallery.images.length} images</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
