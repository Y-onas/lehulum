import { Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function formatDraftTime(iso: string | null): string {
  if (!iso) return 'just now';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return 'recently';
  }
}

interface AdminFormDraftBannerProps {
  draftSavedAt: string | null;
  hasDraft: boolean;
  onDiscard: () => void;
  className?: string;
}

export default function AdminFormDraftBanner({
  draftSavedAt,
  hasDraft,
  onDiscard,
  className = '',
}: AdminFormDraftBannerProps) {
  if (!hasDraft) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 ${className}`}
      role="status"
    >
      <div className="flex items-start gap-2">
        <Clock size={16} className="mt-0.5 shrink-0 text-amber-700" />
        <div>
          <p className="font-medium">Draft saved automatically</p>
          <p className="text-xs text-amber-800/90">
            Last saved {formatDraftTime(draftSavedAt)}. You can leave this page and come back without
            losing your work.
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onDiscard}
        className="shrink-0 border-amber-300 bg-white text-amber-950 hover:bg-amber-100"
      >
        <Trash2 size={14} className="mr-1.5" />
        Discard draft
      </Button>
    </div>
  );
}
