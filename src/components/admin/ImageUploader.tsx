import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Folder, Image, RefreshCw, Search, Upload, X } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { IMAGE_WIDTHS, optimizeImageSrc } from '@/lib/image';
import { IMAGE_UPLOAD_ACCEPT, IMAGE_UPLOAD_LABEL, getImageUploadRejectReason, isAllowedImageFile, prepareImageForUpload } from '@/lib/imageUpload';
import { getAdminAuthToken } from '@/lib/adminAuthToken';

interface ImageUploaderProps {
  value?: string;
  onChange: (mediaId: string, imageUrl: string) => void;
  label: string;
  currentImageUrl?: string;
  folder?: string;
}

export default function ImageUploader({ value, onChange, label, currentImageUrl, folder = 'stories' }: ImageUploaderProps) {
  const { getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const gridItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [uploading, setUploading] = useState(false);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [localPreviewRemoteUrl, setLocalPreviewRemoteUrl] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState(folder || 'all');
  const [dragActive, setDragActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const restoreCursorRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (uploading) return;

    // Parent reset the image (e.g. discard draft) while a local preview is pending.
    if (localPreviewRemoteUrl && currentImageUrl !== localPreviewRemoteUrl) {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl(null);
      setLocalPreviewRemoteUrl(null);
      setPreview(currentImageUrl || null);
      return;
    }

    // Keep the blob preview until the parent form state catches up with the upload.
    if (localPreviewUrl) {
      if (localPreviewRemoteUrl && currentImageUrl === localPreviewRemoteUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(null);
        setLocalPreviewRemoteUrl(null);
        setPreview(currentImageUrl);
      }
      return;
    }

    setPreview(currentImageUrl || null);
  }, [currentImageUrl, localPreviewRemoteUrl, localPreviewUrl, uploading]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const getRawImageUrl = (item: any) => item?.secureUrl || item?.secure_url || item?.url || '';
  const getDisplayImageUrl = (item: any, width: number = IMAGE_WIDTHS.content) =>
    optimizeImageSrc(getRawImageUrl(item), { width });
  const getImageLabel = (item: any) => item.originalFilename || item.original_filename || item.cloudinary_public_id?.split('/').pop() || item.id;
  const getFolder = (item: any) => item.folder || item.cloudinary_public_id?.split('/').slice(0, -1).join('/') || 'uncategorized';

  const folders = useMemo(() => {
    const values = Array.from(new Set(mediaItems.map(getFolder).filter(Boolean)));
    return values.sort((a, b) => {
      if (a === folder) return -1;
      if (b === folder) return 1;
      return a.localeCompare(b);
    });
  }, [mediaItems, folder]);

  const filteredMedia = useMemo(() => {
    const query = search.trim().toLowerCase();
    return mediaItems.filter((item) => {
      const imageUrl = getRawImageUrl(item);
      const itemFolder = getFolder(item);
      const labelText = getImageLabel(item).toLowerCase();
      const matchesFolder = folderFilter === 'all' || itemFolder === folderFilter;
      const matchesSearch = !query || labelText.includes(query) || itemFolder.toLowerCase().includes(query);
      return imageUrl && matchesFolder && matchesSearch;
    });
  }, [folderFilter, mediaItems, search]);

  const loadMedia = async (requestedFolder?: string) => {
    try {
      setLoadingMedia(true);
      const token = await getAdminAuthToken(getToken);
      const folderQuery =
        requestedFolder && requestedFolder !== 'all'
          ? `&folder=${encodeURIComponent(requestedFolder)}`
          : '';
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/media?limit=200${folderQuery}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || error.message || 'Failed to load media');
      }

      const result = await response.json();
      setMediaItems(Array.isArray(result.data) ? result.data : []);
    } catch (error: any) {
      toast.error('Failed to load media: ' + error.message);
    } finally {
      setLoadingMedia(false);
    }
  };

  const openMediaPicker = () => {
    setMediaOpen(true);
    setSearch('');
    setFolderFilter(folder || 'all');
    setActiveIndex(0);
    if (mediaItems.length === 0) {
      loadMedia(folder);
    }
  };

  useEffect(() => {
    if (!mediaOpen) return;
    if (filteredMedia.length === 0) {
      setActiveIndex(0);
      return;
    }
    setActiveIndex((prev) => Math.min(prev, filteredMedia.length - 1));
  }, [filteredMedia.length, mediaOpen]);

  useEffect(() => {
    if (!mediaOpen || filteredMedia.length === 0) return;
    gridItemRefs.current[activeIndex]?.focus();
  }, [activeIndex, filteredMedia.length, mediaOpen]);

  const getGridColumns = () => {
    const width = window.innerWidth;
    if (width >= 1024) return 5;
    if (width >= 768) return 4;
    if (width >= 640) return 3;
    return 2;
  };

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (filteredMedia.length === 0) return;

    let nextIndex = activeIndex;
    const columns = getGridColumns();

    switch (e.key) {
      case 'ArrowRight':
        nextIndex = Math.min(activeIndex + 1, filteredMedia.length - 1);
        break;
      case 'ArrowLeft':
        nextIndex = Math.max(activeIndex - 1, 0);
        break;
      case 'ArrowDown':
        nextIndex = Math.min(activeIndex + columns, filteredMedia.length - 1);
        break;
      case 'ArrowUp':
        nextIndex = Math.max(activeIndex - columns, 0);
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = filteredMedia.length - 1;
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        handleReuse(filteredMedia[activeIndex]);
        return;
      default:
        return;
    }

    e.preventDefault();
    setActiveIndex(nextIndex);
  };

  const forceCursorVisible = () => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlCursor = html.style.cursor;
    const prevBodyCursor = body.style.cursor;

    html.style.cursor = 'default';
    body.style.cursor = 'default';

    const restore = () => {
      html.style.cursor = prevHtmlCursor;
      body.style.cursor = prevBodyCursor;
    };

    restoreCursorRef.current = restore;
    return restore;
  };

  const openFileDialog = () => {
    const restore = forceCursorVisible();
    fileInputRef.current?.click();

    const onFocusBack = () => {
      restore();
      window.removeEventListener('focus', onFocusBack);
    };

    window.addEventListener('focus', onFocusBack, { once: true });
  };

  const uploadImage = async (file?: File | null) => {
    if (!file) return;

    const rejectReason = getImageUploadRejectReason(file);
    if (rejectReason) {
      toast.error(rejectReason);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }

    let uploadFile = file;
    try {
      uploadFile = await prepareImageForUpload(file);
    } catch (error: any) {
      toast.error(error.message || 'Could not prepare image for upload');
      return;
    }

    const objectUrl = URL.createObjectURL(uploadFile);
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(objectUrl);
    setLocalPreviewRemoteUrl(null);
    setPreview(objectUrl);

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('folder', folder);
      formData.append('altText', label);

      const token = await getAdminAuthToken(getToken);
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/media`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || error.message || 'Upload failed');
      }

      const result = await response.json();
      const mediaId = result.data.id;
      const imageUrl = getRawImageUrl(result.data);

      if (!mediaId || !imageUrl) {
        throw new Error('Upload finished but the server did not return a usable image URL');
      }

      setLocalPreviewRemoteUrl(imageUrl);
      setPreview(objectUrl);
      onChange(mediaId, imageUrl);
      setMediaItems((current) => [result.data, ...current.filter((item) => item.id !== mediaId)]);
      toast.success('Image uploaded successfully');
    } catch (error: any) {
      URL.revokeObjectURL(objectUrl);
      setLocalPreviewUrl(null);
      setLocalPreviewRemoteUrl(null);
      setPreview(currentImageUrl || null);
      toast.error('Failed to upload image: ' + error.message);
    } finally {
      setUploading(false);
      setDragActive(false);
      restoreCursorRef.current?.();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    await uploadImage(file);
    e.target.value = '';
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    await uploadImage(file);
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const file = Array.from(e.clipboardData.files || []).find((f) => isAllowedImageFile(f));
    if (!file) return;
    e.preventDefault();
    await uploadImage(file);
  };

  const handleRemove = () => {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setLocalPreviewRemoteUrl(null);
    setPreview(null);
    onChange('', '');
  };

  const handleReuse = (item: any) => {
    const imageUrl = getRawImageUrl(item);
    if (!imageUrl) {
      toast.error('Selected media has no image URL');
      return;
    }

    setPreview(imageUrl);
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setLocalPreviewRemoteUrl(null);
    onChange(item.id, imageUrl);
    setMediaOpen(false);
    toast.success('Image selected');
  };

  return (
    <div className="space-y-3 cursor-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_UPLOAD_ACCEPT}
        onChange={handleFileSelect}
        disabled={uploading}
        className="hidden"
      />

      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <span className="text-[11px] text-gray-400">Folder: {folder}</span>
      </div>

      {preview ? (
        <div className="relative rounded-lg border border-gray-200 overflow-hidden bg-white">
          <img src={optimizeImageSrc(preview, { width: IMAGE_WIDTHS.content })} alt={label} className="w-full h-56 object-cover" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
          <div className="flex flex-wrap gap-2 p-3 border-t border-gray-100">
            <Button type="button" variant="outline" size="sm" onClick={openMediaPicker} className="cursor-pointer">
              <Image size={14} className="mr-1" />
              Replace from library
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={openFileDialog} disabled={uploading} className="cursor-pointer disabled:cursor-pointer">
              <Upload size={14} className="mr-1" />
              {uploading ? 'Uploading...' : 'Upload new'}
            </Button>
          </div>
          <div
            tabIndex={0}
            onPaste={handlePaste}
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setDragActive(true);
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              if (!uploading) setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragActive(false);
            }}
            onDrop={handleDrop}
            className={`mx-3 mb-3 rounded-md border border-dashed px-3 py-2 text-xs transition-colors focus:outline-none ${
              dragActive ? 'border-brand-yellow bg-brand-yellow/10 text-brand-black' : 'border-gray-300 text-gray-500'
            }`}
          >
            Drag/drop or paste image here to replace
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            tabIndex={0}
            onClick={openFileDialog}
            onPaste={handlePaste}
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setDragActive(true);
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              if (!uploading) setDragActive(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragActive(false);
            }}
            onDrop={handleDrop}
            className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-white p-4 text-center transition-colors focus:outline-none ${
              dragActive ? 'border-brand-yellow bg-brand-yellow/10' : 'border-gray-300 hover:border-brand-yellow hover:bg-brand-yellow/10'
            } ${uploading ? 'opacity-70' : ''}`}
          >
            {uploading ? (
              <>
                <div className="mb-2 h-8 w-8 animate-spin rounded-full border-b-2 border-brand-yellow"></div>
                <p className="text-sm text-gray-500">Uploading...</p>
              </>
            ) : (
              <>
                <Upload size={32} className="mb-2 text-gray-400" />
                <p className="text-sm font-medium text-gray-700">Upload image</p>
                <p className="mt-1 text-xs text-gray-500">Click, drag/drop, or paste image</p>
                <p className="mt-1 text-[11px] text-gray-400">{IMAGE_UPLOAD_LABEL} up to 10MB</p>
                <p className="mt-1 text-[10px] text-gray-400">iPhone HEIC: use “All files” if not listed</p>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={openMediaPicker}
            className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-4 text-center transition-colors hover:border-brand-yellow hover:bg-brand-yellow/10"
          >
            <Image size={32} className="mb-2 text-gray-400" />
            <p className="text-sm font-medium text-gray-700">Choose from media library</p>
            <p className="mt-1 text-xs text-gray-500">Search and filter existing uploads</p>
          </button>
        </div>
      )}

      {value && (
        <p className="text-xs text-gray-500">
          Media ID: <code className="bg-gray-100 px-1 py-0.5 rounded">{value}</code>
        </p>
      )}

      {mediaOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4 cursor-auto">
          <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl cursor-auto">
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Choose Image</h3>
                <p className="text-xs text-gray-500">Select an existing upload for {label}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={openFileDialog} disabled={uploading} className="cursor-pointer disabled:cursor-pointer">
                  <Upload size={14} className="mr-1" />
                  {uploading ? 'Uploading...' : 'Upload new'}
                </Button>
                <button
                  type="button"
                  onClick={() => setMediaOpen(false)}
                  className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="border-b border-gray-100 bg-gray-50 px-5 py-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search images or folders..."
                    className="h-9 w-full rounded-md border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-yellow"
                  />
                </div>
                <select
                  value={folderFilter}
                  onChange={(e) => setFolderFilter(e.target.value)}
                  className="h-9 min-w-[180px] rounded-md border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-yellow"
                >
                  <option value="all">All folders</option>
                  {folders.map((itemFolder) => (
                    <option key={itemFolder} value={itemFolder}>
                      {itemFolder}
                    </option>
                  ))}
                </select>
                <Button type="button" variant="outline" size="sm" onClick={() => loadMedia(folderFilter)} disabled={loadingMedia}>
                  <RefreshCw size={14} className={`mr-1 ${loadingMedia ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                <Folder size={12} />
                <span>
                  Current upload folder: <span className="font-medium text-gray-700">{folder}</span>
                </span>
                {folderFilter !== folder && (
                  <button
                    type="button"
                    onClick={() => setFolderFilter(folder)}
                    className="text-brand-black hover:text-brand-black hover:underline"
                  >
                    Jump to current folder
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] text-gray-500">
                Keyboard: arrow keys to move, Enter to select.
              </p>
            </div>

            <div className="min-h-72 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5">
              {loadingMedia ? (
                <div className="flex h-72 items-center justify-center">
                  <div className="h-9 w-9 animate-spin rounded-full border-b-2 border-brand-yellow"></div>
                </div>
              ) : filteredMedia.length > 0 ? (
                <div
                  tabIndex={0}
                  onKeyDown={handleGridKeyDown}
                  className="grid grid-cols-2 gap-3 outline-none sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                >
                  {filteredMedia.map((item, index) => {
                    const imageUrl = getDisplayImageUrl(item, IMAGE_WIDTHS.card);
                    const selected = value === item.id;
                    const active = index === activeIndex;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          gridItemRefs.current[index] = el;
                        }}
                        type="button"
                        onClick={() => {
                          setActiveIndex(index);
                          handleReuse(item);
                        }}
                        onFocus={() => setActiveIndex(index)}
                        className={`group cursor-pointer overflow-hidden rounded-lg border bg-white text-left transition-all hover:border-brand-yellow hover:shadow-sm ${
                          selected
                            ? 'border-brand-yellow ring-2 ring-brand-yellow/20'
                            : active
                              ? 'border-gray-300 ring-2 ring-gray-200'
                              : 'border-gray-200'
                        }`}
                      >
                        <div className="relative aspect-square bg-gray-100">
                          <img src={imageUrl} alt={getImageLabel(item)} className="absolute inset-0 h-full w-full object-cover" />
                          {selected && (
                            <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-yellow text-brand-black">
                              <Check size={14} />
                            </span>
                          )}
                        </div>
                        <div className="space-y-0.5 px-2 py-2">
                          <div className="truncate text-[11px] font-medium text-gray-700">{getImageLabel(item)}</div>
                          <div className="truncate text-[10px] text-gray-400">{getFolder(item)}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex h-72 flex-col items-center justify-center text-center text-sm text-gray-500">
                  <Image size={32} className="mb-2 text-gray-300" />
                  <p>No matching images found</p>
                  <Button type="button" variant="outline" size="sm" onClick={openFileDialog} className="mt-3">
                    Upload instead
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
