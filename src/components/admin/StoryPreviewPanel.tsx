import { ArrowLeft } from 'lucide-react';
import ContentBlockRenderer from '@/components/shared/ContentBlockRenderer';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { mapStoryBlocksForPreview } from '@/lib/storyBlockMapper';
import { Button } from '@/components/ui/button';
import { useCampaigns } from '@/contexts/CMSContext';

type StoryPreviewData = {
  title: string;
  excerpt: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  readTimeMinutes: number;
  heroImageUrl?: string;
  category?: string;
  contentBlocks: Record<string, unknown>[];
  impactStats: Array<{ number: string; label: string }>;
};

type StoryPreviewPanelProps = {
  story: StoryPreviewData;
  onClose: () => void;
};

export default function StoryPreviewPanel({ story, onClose }: StoryPreviewPanelProps) {
  const campaigns = useCampaigns();
  const blocks = mapStoryBlocksForPreview(story.contentBlocks, story.impactStats, story.excerpt);

  const publishLabel = story.publishedDate
    ? new Date(story.publishedDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Draft preview';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-100">
      <header className="shrink-0 bg-white border-b border-gray-200">
        <div className="max-w-[1200px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            <ArrowLeft size={16} className="mr-1" />
            Back to editor
          </Button>
          <p className="text-sm font-semibold text-gray-700">Story preview</p>
          <span className="text-xs text-gray-500 hidden sm:inline">Unsaved changes are included</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-white">
        {story.heroImageUrl && (
          <div className="relative bg-[#e8e8e8]">
            <OptimizedImage
              src={story.heroImageUrl}
              alt=""
              width={1600}
              className="w-full h-[32vh] max-h-[360px] object-cover"
            />
          </div>
        )}

        <div className="max-w-[720px] mx-auto px-4 py-8 md:py-12">
          {story.category && (
            <p className="text-sm font-semibold text-[#F5C400] mb-3">{story.category}</p>
          )}
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">{story.title || 'Untitled story'}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#333333] mb-8 pb-6 border-b border-black/10">
            <span>{publishLabel}</span>
            {(story.authorName || story.authorRole) && (
              <span>
                {story.authorName || 'Staff Writer'}
                {story.authorRole ? `, ${story.authorRole}` : ''}
              </span>
            )}
            <span>{story.readTimeMinutes || 5} min read</span>
          </div>

          {story.excerpt && !story.contentBlocks.length && (
            <p className="text-lg text-[#333333] leading-relaxed mb-8">{story.excerpt}</p>
          )}

          <ContentBlockRenderer blocks={blocks} campaigns={campaigns} />
        </div>
      </div>
    </div>
  );
}
