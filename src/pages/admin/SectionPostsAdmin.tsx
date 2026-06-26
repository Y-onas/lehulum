import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Trash2, Star } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';
import { SECTIONS } from '@/lib/sectionConfig';
import type { SectionKey } from '@/lib/sectionConfig';
import { toast } from 'sonner';

interface SectionPostRow {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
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
  archived: 'ARCHIVED',
};

export default function SectionPostsAdmin({ section }: { section: SectionKey }) {
  const config = SECTIONS[section];
  const navigate = useNavigate();
  const api = useAdminAPI();
  const confirm = useConfirm();
  const [posts, setPosts] = useState<SectionPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(search && { search }),
      });

      const response = await api.get<any>(`${config.apiPath}?${params}`);
      setPosts(response.data.items || []);
      setTotal(response.data.total || 0);
    } catch (error: any) {
      toast.error(`Failed to load ${config.label} content: ` + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    loadPosts();
  }, [search]);

  useEffect(() => {
    loadPosts();
  }, [page, statusFilter]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await confirm({
      title: `Delete ${config.label} post?`,
      description: 'This will permanently remove the post. This action cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      await api.delete(`${config.apiPath}/${id}`);
      toast.success('Deleted');
      loadPosts();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-7xl">
      <PageHeader
        title={config.label}
        subtitle={`Manage ${config.label.toLowerCase()} content with dedicated fields and rich blocks`}
        action={
          <button
            onClick={() => navigate(`${config.adminPath}/new`)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            <Plus size={14} />
            <span>New {config.label} Post</span>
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
          { value: 'archived', label: 'Archived' },
        ]}
      />

      {loading ? (
        <div className="bg-white rounded-lg border border-gray-100 p-8 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
          <p className="mt-2 text-sm text-gray-500">Loading...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400">
                  <th className="text-left px-4 py-2.5 font-medium">Post</th>
                  <th className="text-left px-4 py-2.5 font-medium">Location</th>
                  <th className="text-left px-4 py-2.5 font-medium">Author</th>
                  <th className="text-left px-4 py-2.5 font-medium">Status</th>
                  <th className="text-left px-4 py-2.5 font-medium">Date</th>
                  <th className="text-right px-4 py-2.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    onClick={() => navigate(`${config.adminPath}/${post.id}/edit`)}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-3">
                        {post.cardImageUrl && (
                          <img src={post.cardImageUrl} alt="" className="w-12 h-12 rounded object-cover flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="font-medium text-gray-800 truncate">{post.title}</div>
                            {post.isFeatured && (
                              <Star size={12} className="text-amber-500 fill-amber-500 flex-shrink-0" />
                            )}
                          </div>
                          {post.excerpt && (
                            <div className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">{post.excerpt}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{post.locationName || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{post.authorName || '-'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={post.status} label={statusLabels[post.status] || post.status} />
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {post.publishedDate
                        ? new Date(post.publishedDate).toLocaleDateString()
                        : new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => handleDelete(post.id, e)}
                          className="p-1.5 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No {config.label.toLowerCase()} posts yet. Create your first one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 20 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <span>
            Page {page} of {Math.ceil(total / 20)}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= Math.ceil(total / 20)}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
