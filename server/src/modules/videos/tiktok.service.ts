import { ApiError } from '../../shared/middleware/error.middleware.js';

export function extractTikTokVideoId(url: string): string | null {
  const trimmed = url.trim();
  const match = trimmed.match(/\/video\/(\d+)/);
  return match?.[1] ?? null;
}

/** Canonical TikTok watch URL without tracking/query params. */
export function normalizeTikTokUrl(url: string): string {
  const videoId = extractTikTokVideoId(url);
  if (!videoId) return url.trim();

  try {
    const parsed = new URL(url.trim());
    const handleMatch = parsed.pathname.match(/^\/(@[^/]+)\/video\//);
    if (handleMatch) {
      return `https://www.tiktok.com${handleMatch[1]}/video/${videoId}`;
    }
  } catch {
    // fall through
  }

  return `https://www.tiktok.com/video/${videoId}`;
}

export function isLikelyExpiredTikTokThumbnail(url?: string | null): boolean {
  if (!url) return true;
  if (!url.includes('tiktokcdn')) return false;

  try {
    const parsed = new URL(url);
    const expires = parsed.searchParams.get('x-expires');
    if (!expires) return true;
    const expiresAt = Number.parseInt(expires, 10) * 1000;
    if (Number.isNaN(expiresAt)) return true;
    return Date.now() >= expiresAt - 60_000;
  } catch {
    return true;
  }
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
    const canonicalUrl = normalizeTikTokUrl(url);
    const response = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(canonicalUrl)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { thumbnail_url?: string };
    return data.thumbnail_url || null;
  } catch {
    return null;
  }
}
