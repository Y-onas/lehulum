import { parseYouTubeUrl } from './youtube.service.js';
import { parseTikTokUrl } from './tiktok.service.js';

export type VideoPlatform = 'youtube' | 'tiktok';

export interface ParsedVideoData {
  platform: VideoPlatform;
  videoId: string;
  sourceUrl: string;
  thumbnailUrl: string;
  embedUrl: string;
}

export function detectVideoPlatform(url: string): VideoPlatform | null {
  const lower = url.toLowerCase();
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  return null;
}

export function parseVideoUrl(url: string): ParsedVideoData {
  const trimmed = url.trim();
  const platform = detectVideoPlatform(trimmed);

  if (platform === 'tiktok') {
    const parsed = parseTikTokUrl(trimmed);
    return {
      platform: 'tiktok',
      videoId: parsed.videoId,
      sourceUrl: trimmed,
      thumbnailUrl: parsed.thumbnailUrl,
      embedUrl: parsed.embedUrl,
    };
  }

  const parsed = parseYouTubeUrl(trimmed);
  return {
    platform: 'youtube',
    videoId: parsed.videoId,
    sourceUrl: trimmed,
    thumbnailUrl: parsed.thumbnailUrl,
    embedUrl: parsed.embedUrl,
  };
}
