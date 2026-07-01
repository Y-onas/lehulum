import type { ContentBlock } from '@/types/content';

/** Map API / editor story blocks to CMS ContentBlock shape for rendering. */
export function mapStoryBlock(block: Record<string, unknown>, index: number): ContentBlock | null {
  const id = `story-block-${index}`;
  const type = String(block.type ?? '');

  if (type === 'paragraph' || type === 'intro_paragraph') {
    return { id, type: 'paragraph', data: { text: String(block.content ?? '') } };
  }

  if (type === 'quote') {
    return {
      id,
      type: 'pullQuote',
      data: { text: String(block.content ?? ''), author: String(block.author ?? '') },
    };
  }

  if (type === 'impact_numbers') {
    const stats = Array.isArray(block.stats) ? block.stats : [];
    return {
      id,
      type: 'statisticBlock',
      data: {
        stats: stats.map((stat: Record<string, unknown>) => ({
          value: String(stat.number ?? ''),
          label: String(stat.label ?? ''),
        })),
      },
    };
  }

  if (type === 'image') {
    return {
      id,
      type: 'image',
      data: {
        src: String(block.imageUrl ?? ''),
        alt: String(block.caption ?? ''),
        caption: String(block.caption ?? ''),
      },
    };
  }

  if (type === 'video') {
    const url = String(block.url ?? '');
    return {
      id,
      type: 'videoEmbed',
      data: {
        url,
        caption: String(block.caption ?? ''),
        platform:
          block.platform ||
          (url.includes('tiktok.com') ? 'tiktok' : 'youtube'),
      },
    };
  }

  if (type === 'donation_cta') {
    return {
      id,
      type: 'donationCta',
      data: {
        heading: String(block.heading ?? 'Support this work'),
        description: String(block.description ?? ''),
        buttonText: String(block.buttonText ?? 'Donate Now'),
        campaignId: String(block.campaignId ?? ''),
        text: String(block.description ?? block.heading ?? 'Support this work'),
      },
    };
  }

  return null;
}

export function mapStoryBlocksForPreview(
  contentBlocks: Record<string, unknown>[],
  impactStats?: Array<{ number: string; label: string }>,
  excerpt?: string
): ContentBlock[] {
  const blocks = contentBlocks
    .map((block, index) => mapStoryBlock(block, index))
    .filter((block): block is ContentBlock => block !== null);

  const hasInlineImpact = contentBlocks.some((block) => block?.type === 'impact_numbers');

  if (blocks.length === 0 && excerpt?.trim()) {
    blocks.push({
      id: 'story-summary',
      type: 'paragraph',
      data: { text: excerpt.trim() },
    });
  }

  if (!hasInlineImpact && impactStats?.length) {
    blocks.push({
      id: 'story-impact-stats',
      type: 'statisticBlock',
      data: {
        stats: impactStats.map((stat) => ({
          value: stat.number || '',
          label: stat.label || '',
        })),
      },
    });
  }

  return blocks;
}
