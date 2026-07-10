import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Plus, Edit2, Trash2, Video, Lock, ExternalLink } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface VideoSource {
  type: string;
  id: string;
  title: string;
  editPath: string;
}

interface AdminVideo {
  id: string;
  title?: string;
  youtube_url?: string;
  platform?: 'youtube' | 'tiktok';
  thumbnail_url?: string;
  description?: string;
  caption?: string;
  category?: string;
  published?: boolean;
  featured?: boolean;
  synced_from_content?: boolean;
  is_standalone?: boolean;
  sources?: VideoSource[];
}

const EMPTY_FORM = {
  youtubeUrl: '',
  title: '',
  description: '',
  caption: '',
  category: '',
  published: true,
  featured: false,
};

function sourceLabel(type: string): string {
  switch (type) {
    case 'work':
      return 'Work';
    case 'campaign':
      return 'Campaign';
    case 'story':
      return 'Story';
    case 'telehealth':
      return 'Telehealth';
    case 'research':
      return 'Research';
    default:
      return type;
  }
}

function platformOf(video: AdminVideo): 'youtube' | 'tiktok' {
  return video.platform || ((video.youtube_url || '').includes('tiktok.com') ? 'tiktok' : 'youtube');
}

export default function Videos() {
  const api = useAdminAPI();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<AdminVideo | null>(null);
  const [deletingVideo, setDeletingVideo] = useState<AdminVideo | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const loadVideos = async () => {
    setLoading(true);
    try {
      const response = await api.get<{ success: boolean; data: AdminVideo[] }>('/videos/manage');
      setVideos(Array.isArray(response?.data) ? response.data : []);
    } catch {
      setVideos([]);
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const standaloneVideos = useMemo(
    () => videos.filter((video) => video.is_standalone),
    [videos]
  );

  const syncedVideos = useMemo(
    () => videos.filter((video) => !video.is_standalone),
    [videos]
  );

  const categories = Array.from(
    new Set(videos.map((video) => video.category).filter(Boolean))
  ) as string[];

  const filterList = (list: AdminVideo[]) =>
    list.filter((video) => {
      const title = (video.title || '').toLowerCase();
      const matchesSearch = !search || title.includes(search.toLowerCase());
      const matchesFilter =
        filter === 'all' || (video.category || '').toLowerCase() === filter.toLowerCase();
      return matchesSearch && matchesFilter;
    });

  const filteredStandalone = filterList(standaloneVideos);
  const filteredSynced = filterList(syncedVideos);

  const openCreate = () => {
    setEditingVideo(null);
    setForm({ ...EMPTY_FORM });
    setDialogOpen(true);
  };

  const openEdit = (video: AdminVideo) => {
    setEditingVideo(video);
    setForm({
      youtubeUrl: video.youtube_url || '',
      title: video.title || '',
      description: video.description || '',
      caption: video.caption || '',
      category: video.category || '',
      published: video.published !== false,
      featured: Boolean(video.featured),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingVideo && !form.youtubeUrl.trim()) {
      toast.error('Video URL is required');
      return;
    }

    try {
      setSaving(true);
      if (editingVideo) {
        await api.patch(`/videos/${editingVideo.id}`, {
          title: form.title.trim() || undefined,
          description: form.description.trim() || undefined,
          caption: form.caption.trim() || undefined,
          category: form.category.trim() || undefined,
          published: form.published,
          featured: form.featured,
        });
        toast.success('Video updated');
      } else {
        await api.post('/videos', {
          youtubeUrl: form.youtubeUrl.trim(),
          title: form.title.trim() || undefined,
          description: form.description.trim() || undefined,
          caption: form.caption.trim() || undefined,
          category: form.category.trim() || undefined,
          published: form.published,
          featured: form.featured,
        });
        toast.success('Video created');
      }
      setDialogOpen(false);
      await loadVideos();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save video');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingVideo) return;
    try {
      await api.delete(`/videos/${deletingVideo.id}`);
      toast.success('Video deleted');
      setDeleteDialogOpen(false);
      setDeletingVideo(null);
      await loadVideos();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete video');
    }
  };

  const renderCard = (video: AdminVideo, editable: boolean) => {
    const platform = platformOf(video);
    return (
      <div
        key={video.id}
        className="bg-white rounded-lg border border-gray-100 overflow-hidden hover:border-gray-200 transition-colors"
      >
        <div className="aspect-video bg-gray-100 flex items-center justify-center relative overflow-hidden">
          {video.thumbnail_url ? (
            <img src={video.thumbnail_url} alt={video.title || ''} className="h-full w-full object-cover" />
          ) : (
            <Video size={32} className="text-gray-300" />
          )}
          {!editable && (
            <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[10px] text-white">
              <Lock size={10} />
              Synced
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="text-[12px] font-medium text-gray-800 line-clamp-2">
            {video.title || 'Untitled video'}
          </h3>
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <span className="text-[10px] bg-[#F5C400]/15 text-[#8a6d00] px-1.5 py-0.5 rounded capitalize">
              {platform}
            </span>
            {video.category && (
              <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                {video.category}
              </span>
            )}
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded ${
                video.published ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {video.published ? 'Published' : 'Draft'}
            </span>
          </div>

          {!editable && video.sources && video.sources.length > 0 && (
            <div className="mt-3 space-y-1">
              {video.sources.map((source) => (
                <Link
                  key={`${source.type}-${source.id}`}
                  to={source.editPath}
                  className="flex items-center gap-1 text-[10px] text-[#8a6d00] hover:text-[#F5C400]"
                >
                  <ExternalLink size={10} />
                  {sourceLabel(source.type)}: {source.title}
                </Link>
              ))}
            </div>
          )}

          {editable && (
            <div className="flex items-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => openEdit(video)}
                className="inline-flex items-center gap-1 text-[11px] text-gray-600 hover:text-[#F5C400]"
              >
                <Edit2 size={12} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeletingVideo(video);
                  setDeleteDialogOpen(true);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Videos"
        subtitle="Standalone videos can be managed here. Videos synced from Works, Stories, Campaigns, Telehealth, or Research are read-only and must be edited from their source content."
        action={
          <Button onClick={openCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000] text-black">
            <Plus size={16} className="mr-1" />
            Add Video
          </Button>
        }
      />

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
        <div className="space-y-10">
          <section>
            <h2 className="text-sm font-semibold text-gray-800 mb-1">Standalone Videos</h2>
            <p className="text-xs text-gray-500 mb-4">
              Created directly in Videos. You can edit or delete these here.
            </p>
            {filteredStandalone.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStandalone.map((video) => renderCard(video, true))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-gray-200 px-6 py-10 text-center text-[12px] text-gray-400">
                No standalone videos yet. Click &quot;Add Video&quot; to create one.
              </div>
            )}
          </section>

          <section>
            <h2 className="text-sm font-semibold text-gray-800 mb-1">Synced from Content</h2>
            <p className="text-xs text-gray-500 mb-4">
              Linked from Works, Stories, Campaigns, Telehealth, or Research. Edit them from the source content.
            </p>
            {filteredSynced.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSynced.map((video) => renderCard(video, false))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-gray-200 px-6 py-10 text-center text-[12px] text-gray-400">
                No synced videos found.
              </div>
            )}
          </section>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingVideo ? 'Edit Video' : 'Add Standalone Video'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {!editingVideo && (
              <FormField label="Video URL" required>
                <Input
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or TikTok URL"
                  className={fieldInputClass}
                />
              </FormField>
            )}
            <FormField label="Title">
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={fieldInputClass}
              />
            </FormField>
            <FormField label="Description">
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className={fieldInputClass}
              />
            </FormField>
            <FormField label="Caption">
              <Input
                value={form.caption}
                onChange={(e) => setForm({ ...form, caption: e.target.value })}
                className={fieldInputClass}
              />
            </FormField>
            <FormField label="Category">
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={fieldInputClass}
              />
            </FormField>
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-brand-yellow hover:bg-[#E0B000] text-black"
            >
              {saving ? 'Saving...' : editingVideo ? 'Save Changes' : 'Create Video'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete video?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove &quot;{deletingVideo?.title || 'this video'}&quot; from the Videos page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
