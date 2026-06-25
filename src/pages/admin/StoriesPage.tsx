import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { FileText, Plus, Trash2, RefreshCw, Star } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';
import { toast } from 'sonner';

interface Story {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  storyTypeName?: string;
  storyTypeSlug?: string;
  locationName?: string;
  authorName?: string;
  publishedDate?: string;
  readTimeMinutes?: number;
  isFeatured: boolean;
  status: string;
  cardImageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

const statusLabels: Record<string, string> = {
  draft: 'DRAFT',
  published: 'PUBLISHED',
  scheduled: 'SCHEDULED',
  archived: 'ARCHIVED',
  deleted: 'DELETED',
};

export default function StoriesPage() {
  const navigate = useNavigate();
  const api = useAdminAPI();
  const confirm = useConfirm();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadStories = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(search && { search }),
      });

      const response = await api.get<any>(`/stories?${params}`);
      setStories(response.data.items || []);
      setTotal(response.data.total || 0);
    } catch (error: any) {
      toast.error('Failed to load stories: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    loadStories();
  }, [search]);

  useEffect(() => {
    loadStories();
  }, [page, statusFilter]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await confirm({
      title: 'Move story to trash?',
      description: 'This story will be moved to trash and removed from the public site.',
      confirmLabel: 'Move to trash',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      await api.delete(`/stories/${id}`);
      toast.success('Story moved to trash');
      loadStories();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const handleDuplicate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await api.post<any>(`/stories/${id}/duplicate`, {});
      toast.success('Story duplicated');
      navigate(`/admin/stories/${response.data.id}/edit`);
    } catch (error: any) {
      toast.error('Failed to duplicate: ' + error.message);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl">
      <PageHeader
        title="Stories"
        subtitle="Manage patient stories, outreach reports, and impact stories"
        action={
          <button
            onClick={() => navigate('/admin/stories/new')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            <Plus size={14} />
            <span>New Story</span>
          </button>
        }
      />

      <SearchFilter
        search={search}
        onSearch={setSearch}
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { value: 'all', label: 'All Status' },
          { value: 'draft', label: 'Draft' },
          { value: 'published', label: 'Published' },
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'archived', label: 'Archived' },
        ]}
      />

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-100 p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
          <p className="mt-2 text-sm text-gray-500">Loading stories...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400">
                  <th className="text-left px-4 py-2.5 font-medium">Story</th>
                  <th className="text-left px-4 py-2.5 font-medium">Type</th>
                  <th className="text-left px-4 py-2.5 font-medium">Location</th>
                  <th className="text-left px-4 py-2.5 font-medium">Author</th>
                  <th className="text-left px-4 py-2.5 font-medium">Status</th>
                  <th className="text-left px-4 py-2.5 font-medium">Date</th>
                  <th className="text-right px-4 py-2.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stories.map((story) => (
                  <tr
                    key={story.id}
                    onClick={() => navigate(`/admin/stories/${story.id}/edit`)}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        {story.cardImageUrl && (
                          <img
                            src={story.cardImageUrl}
                            alt=""
                            className="w-12 h-12 rounded object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="font-medium text-gray-800 truncate">{story.title}</div>
                            {story.isFeatured && (
                              <Star size={12} className="text-amber-500 fill-amber-500 flex-shrink-0" />
                            )}
                          </div>
                          {story.excerpt && (
                            <div className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">
                              {story.excerpt}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{story.storyTypeName || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{story.locationName || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{story.authorName || '-'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={story.status}
                        label={statusLabels[story.status] || story.status}
                      />
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {story.publishedDate
                        ? new Date(story.publishedDate).toLocaleDateString()
                        : new Date(story.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => handleDuplicate(story.id, e)}
                          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                          title="Duplicate"
                        >
                          <RefreshCw size={14} className="text-gray-500" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(story.id, e)}
                          className="p-1.5 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {stories.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium">No stories found</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Create your first story to get started
                      </p>
                      <button
                        onClick={() => navigate('/admin/stories/new')}
                        className="mt-4 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-sm font-medium rounded-md transition-colors"
                      >
                        Create Story
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {total > 20 && (
            <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of {total} stories
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 text-sm border border-gray-200 rounded disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * 20 >= total}
                  className="px-3 py-1 text-sm border border-gray-200 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
