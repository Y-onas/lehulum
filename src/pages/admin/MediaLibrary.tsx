import { useEffect, useRef, useState } from 'react';
import { Image, Upload, Grid, List, Trash2, Edit3 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { getAdminAuthToken } from '@/lib/adminAuthToken';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import LoadingSpinner from '@/components/admin/shared/LoadingSpinner';
import ErrorMessage from '@/components/admin/shared/ErrorMessage';
import EmptyState from '@/components/admin/shared/EmptyState';
import { useAdminAPI } from '@/lib/api-client';
import { useConfirm } from '@/components/admin/shared/ConfirmProvider';
import { IMAGE_UPLOAD_ACCEPT, IMAGE_UPLOAD_LABEL, getImageUploadRejectReason, prepareImageForUpload } from '@/lib/imageUpload';

interface MediaAsset {
  id: string;
  cloudinary_public_id?: string;
  url?: string;
  secure_url?: string;
  secureUrl?: string;
  resource_type?: string;
  format?: string;
  bytes?: number;
  folder?: string;
  alt_text?: string;
  caption?: string;
  uploaded_by?: string;
  created_at?: string;
}

function imageUrl(item: MediaAsset) {
  return item.secure_url || item.secureUrl || item.url || '';
}

function filename(item: MediaAsset) {
  return item.cloudinary_public_id?.split('/').pop() || item.id;
}

function mediaType(item: MediaAsset) {
  if (item.resource_type === 'image') return 'image';
  if (item.resource_type === 'video') return 'video';
  return item.format || item.resource_type || 'file';
}

function formatSize(bytes?: number) {
  if (!bytes) return '-';
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function MediaLibrary() {
  const api = useAdminAPI();
  const confirm = useConfirm();
  const { getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<any>('/media?limit=100');
      setMediaItems(Array.isArray(response.data) ? response.data : []);
    } catch (err: any) {
      const message = err.message || 'Failed to load media';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const rejectReason = getImageUploadRejectReason(file);
    if (rejectReason) {
      toast.error(rejectReason);
      event.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      event.target.value = '';
      return;
    }

    let uploadFile = file;
    try {
      uploadFile = await prepareImageForUpload(file);
    } catch (err: any) {
      toast.error(err.message || 'Could not prepare image for upload');
      event.target.value = '';
      return;
    }

    try {
      setUploading(true);
      const token = await getAdminAuthToken(getToken);
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('folder', 'media-library');
      formData.append('altText', uploadFile.name);

      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/media`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || 'Upload failed');
      }

      toast.success('Media uploaded successfully');
      event.target.value = '';
      loadMedia();
    } catch (err: any) {
      toast.error('Failed to upload media: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedItems.size === 0) return;
    const ok = await confirm({
      title: 'Delete selected media?',
      description: `This will permanently delete ${selectedItems.size} selected item(s). This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    });
    if (!ok) return;

    try {
      await Promise.all(Array.from(selectedItems).map((id) => api.delete(`/media/${id}`)));
      toast.success('Selected media deleted');
      setSelectedItems(new Set());
      loadMedia();
    } catch (err: any) {
      toast.error('Failed to delete media: ' + err.message);
    }
  };

  const filtered = mediaItems.filter((item) => {
    const name = filename(item).toLowerCase();
    const matchesSearch = !search || name.includes(search.toLowerCase()) || item.alt_text?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || mediaType(item) === filter;
    return matchesSearch && matchesFilter;
  });

  const toggleSelect = (id: string) => {
    const next = new Set(selectedItems);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedItems(next);
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadMedia} />;

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Media Library"
        subtitle={`Upload images: ${IMAGE_UPLOAD_LABEL}. iPhone HEIC photos are converted to JPG in your browser before upload. If HEIC is hidden, choose “All files”.`}
        action={
          <>
            <input ref={fileInputRef} type="file" accept={IMAGE_UPLOAD_ACCEPT} onChange={handleUpload} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] disabled:opacity-60 text-brand-black text-[12px] font-medium rounded-md transition-colors"
            >
              <Upload size={14} />
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
            </button>
          </>
        }
      />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media..."
            className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow w-48"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="document">Documents</option>
          </select>
          {selectedItems.size > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-red-600 hover:bg-red-50 rounded-md transition-colors"
            >
              <Trash2 size={12} />
              <span>Delete ({selectedItems.size})</span>
            </button>
          )}
        </div>
        <div className="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden">
          <button onClick={() => setViewMode('grid')} className={`p-1.5 ${viewMode === 'grid' ? 'bg-gray-100 text-gray-800' : 'text-gray-400'}`}>
            <Grid size={14} />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-1.5 ${viewMode === 'list' ? 'bg-gray-100 text-gray-800' : 'text-gray-400'}`}>
            <List size={14} />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-10">
          <EmptyState icon={Image} title="No media found" description="Upload media or adjust your search/filter." />
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleSelect(item.id)}
              className={`relative aspect-square bg-white rounded-lg border overflow-hidden cursor-pointer transition-all ${selectedItems.has(item.id) ? 'border-brand-yellow ring-2 ring-brand-yellow/30' : 'border-gray-100 hover:border-gray-200'}`}
            >
              {imageUrl(item) ? (
                <img src={imageUrl(item)} alt={item.alt_text || filename(item)} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Image size={24} className="text-gray-200" />
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/60 to-transparent">
                <div className="text-[9px] text-white truncate">{filename(item)}</div>
              </div>
              {selectedItems.has(item.id) && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-brand-yellow rounded-full flex items-center justify-center">
                  <span className="text-white text-[8px]">✓</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                <th className="text-left px-4 py-2.5 font-medium w-8"></th>
                <th className="text-left px-4 py-2.5 font-medium">File</th>
                <th className="text-left px-4 py-2.5 font-medium">Type</th>
                <th className="text-left px-4 py-2.5 font-medium">Size</th>
                <th className="text-left px-4 py-2.5 font-medium">Folder</th>
                <th className="text-left px-4 py-2.5 font-medium">Alt Text</th>
                <th className="text-left px-4 py-2.5 font-medium w-16"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-2.5">
                    <input type="checkbox" checked={selectedItems.has(item.id)} onChange={() => toggleSelect(item.id)} className="rounded" />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      {imageUrl(item) ? <img src={imageUrl(item)} alt="" className="h-8 w-8 rounded object-cover" /> : <Image size={16} className="text-gray-300" />}
                      <span className="font-medium text-gray-800 truncate max-w-[220px]">{filename(item)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="capitalize text-gray-500">{mediaType(item)}</span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-500">{formatSize(item.bytes)}</td>
                  <td className="px-4 py-2.5 text-gray-500">{item.folder || '-'}</td>
                  <td className="px-4 py-2.5">
                    {item.alt_text ? (
                      <span className="text-brand-yellow text-[11px]">Set</span>
                    ) : (
                      <span className="text-red-500 text-[11px]">Missing</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <button className="p-1 text-gray-400 hover:text-brand-yellow transition-colors">
                      <Edit3 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
