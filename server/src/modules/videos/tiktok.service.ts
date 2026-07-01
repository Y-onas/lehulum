import { ApiError } from '../../shared/middleware/error.middleware.js';

export function extractTikTokVideoId(url: string): string | null {
  const trimmed = url.trim();
  const match = trimmed.match(/\/video\/(\d+)/);
  return match?.[1] ?? null;
}

export function parseTikTokUrl(url: string) {
  const videoId = extractTikTokVideoId(url);
  if (!videoId) {
    throw new ApiError(400, 'Invalid TikTok URL. Use a link like https://www.tiktok.com/@user/video/1234567890');
  }

  return {
    videoId,
    thumbnailUrl: '',
    embedUrl: `https://www.tiktok.com/player/v1/${videoId}?music_info=0&description=0&rel=0`,
  };
}

export async function fetchTikTokThumbnail(url: string): Promise<string | null> {
  try {
    const response = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { thumbnail_url?: string };
    return data.thumbnail_url || null;
  } catch {
    return null;
  }
}
