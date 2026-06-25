import { extractYouTubeVideoId, generateYouTubeThumbnailUrl } from '../../shared/utils/youtube.js';
import { ApiError } from '../../shared/middleware/error.middleware.js';

export interface ParsedYouTubeData {
  videoId: string;
  thumbnailUrl: string;
  embedUrl: string;
}

export function parseYouTubeUrl(url: string): ParsedYouTubeData {
  const videoId = extractYouTubeVideoId(url);
  
  if (!videoId) {
    throw new ApiError(400, 'Invalid YouTube URL');
  }

  return {
    videoId,
    thumbnailUrl: generateYouTubeThumbnailUrl(videoId, 'hq'),
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
  };
}
