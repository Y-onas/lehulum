import { useEffect, useState } from 'react';
import { Video } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import { publicAPI } from '@/lib/api';

interface VideoRow {
  id: string;
  title?: string;
  youtube_url?: string;
  platform?: 'youtube' | 'tiktok';
  thumbnail_url?: string;
  category?: string;
  published?: boolean;
}

export default function Videos() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicAPI
      .getVideos()
      .then((response: any) => {
        const rows = Array.isArray(response?.data) ? response.data : [];
        setVideos(rows);
      })
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = videos.filter((video) => {
    const title = (video.title || '').toLowerCase();
    const matchesSearch = !search || title.includes(search.toLowerCase());
    const matchesFilter =
      filter === 'all' || (video.category || '').toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const categories = Array.from(
    new Set(videos.map((video) => video.category).filter(Boolean))
  ) as string[];

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader title="Videos" subtitle="Videos synced from stories, research, telehealth, campaigns, and works (YouTube and TikTok)" />
      <SearchFilter
        search={search}
        onSearch={setSearch}
        filterValue={filter}
        onFilterChange={setFilter}
        filterOptions={[
          { value: 'all', label: 'All Categories' },
          ...categories.map((category) => ({ value: category, label: category })),
        ]}
      />
      {loading ? (
        <div className="py-12 text-center text-sm text-gray-500">Loading videos...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((video) => {
            const platform =
              video.platform || ((video.youtube_url || '').includes('tiktok.com') ? 'tiktok' : 'youtube');
            return (
            <div key={video.id} className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:border-gray-200 transition-colors">
              <div className="aspect-video bg-gray-100 flex items-center justify-center relative overflow-hidden">
                {video.thumbnail_url ? (
                  <img src={video.thumbnail_url} alt={video.title || ''} className="h-full w-full object-cover" />
                ) : (
                  <Video size={32} className="text-gray-300" />
                )}
              </div>
              <div className="p-3">
                <h3 className="text-[12px] font-medium text-gray-800 line-clamp-2">{video.title || 'Untitled video'}</h3>
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <span className="text-[10px] bg-[#F5C400]/15 text-[#8a6d00] px-1.5 py-0.5 rounded capitalize">
                    {platform}
                  </span>
                  {video.category && (
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{video.category}</span>
                  )}
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400 text-[12px]">No videos found</div>
      )}
    </div>
  );
}
