import { Plus, Trash2, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface LinkedVideoEntry {
  url: string;
  caption: string;
  category: string;
}

interface LinkedVideosEditorProps {
  value: LinkedVideoEntry[];
  onChange: (entries: LinkedVideoEntry[]) => void;
  title?: string;
  description?: string;
  defaultCategory?: string;
}

const emptyEntry = (category = ''): LinkedVideoEntry => ({ url: '', caption: '', category });

export default function LinkedVideosEditor({
  value,
  onChange,
  title = 'Videos',
  description = 'Add YouTube or TikTok links. Saved videos appear on the public Videos page.',
  defaultCategory = '',
}: LinkedVideosEditorProps) {
  const entries = value.length > 0 ? value : [emptyEntry(defaultCategory)];

  const updateEntry = (index: number, patch: Partial<LinkedVideoEntry>) => {
    const next = entries.map((entry, i) => (i === index ? { ...entry, ...patch } : entry));
    onChange(next);
  };

  const addEntry = () => {
    onChange([...entries, emptyEntry(defaultCategory)]);
  };

  const removeEntry = (index: number) => {
    const next = entries.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : [emptyEntry(defaultCategory)]);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
          <Video size={18} />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-700">{title}</h2>
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
      </div>

      <div className="space-y-4">
        {entries.map((entry, index) => (
          <div key={index} className="rounded-lg border border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs uppercase tracking-wide text-gray-500">Video {index + 1}</Label>
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEntry(index)}
                  className="text-red-500 hover:text-red-700 p-1"
                  aria-label={`Remove video ${index + 1}`}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            <Input
              value={entry.url}
              onChange={(e) => updateEntry(index, { url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=... or https://www.tiktok.com/@user/video/..."
            />
            <Input
              value={entry.caption}
              onChange={(e) => updateEntry(index, { caption: e.target.value })}
              placeholder="Video caption (optional)"
            />
            <Input
              value={entry.category}
              onChange={(e) => updateEntry(index, { category: e.target.value })}
              placeholder="Category (e.g. Research, Tele Health, Campaign)"
            />
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addEntry} className="mt-4">
        <Plus size={14} className="mr-1" />
        Add another video
      </Button>
    </div>
  );
}

export function linkedVideosFromApi(videos: any[] | undefined): LinkedVideoEntry[] {
  if (!Array.isArray(videos) || videos.length === 0) {
    return [{ url: '', caption: '', category: '' }];
  }

  return videos.map((video) => ({
    url: video.youtube_url || video.youtubeUrl || '',
    caption: video.caption || '',
    category: video.category || '',
  }));
}

export function linkedVideosToPayload(entries: LinkedVideoEntry[]) {
  return entries
    .map((entry) => ({
      url: entry.url.trim(),
      caption: entry.caption.trim() || undefined,
      category: entry.category.trim() || undefined,
    }))
    .filter((entry) => entry.url.length > 0);
}
