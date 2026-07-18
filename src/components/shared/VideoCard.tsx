import { useState } from 'react';
import type { Video } from '@/types/content';
import VideoEmbed from '@/components/shared/VideoEmbed';
import {
  getVideoEmbedUrl,
  getVideoFrameClass,
  getYoutubeThumbnail,
  resolveVideoPlatform,
} from '@/lib/video-url';
import { getVideoGroup, getVideoGroupLabel } from '@/lib/videoCategories';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getThumbnailSrc(video: Video, platform: ReturnType<typeof resolveVideoPlatform>): string {
  if (platform === 'tiktok' && video.id) {
    return `${API_BASE}/videos/tiktok-thumbnail/${encodeURIComponent(video.id)}`;
  }

  return video.thumbnail || (platform === 'youtube' ? getYoutubeThumbnail(video.youtubeUrl) : '');
}

export default function VideoCard({ video, layout = 'grid' }: { video: Video; layout?: 'grid' | 'list' }) {
  const [playing, setPlaying] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const sourceUrl = video.youtubeUrl;
  const platform = resolveVideoPlatform(sourceUrl, video.platform);
  const embedUrl = getVideoEmbedUrl(sourceUrl, platform);
  const thumbnail = thumbnailFailed ? '' : getThumbnailSrc(video, platform);

  const frameClass = getVideoFrameClass(platform, layout);

  const player = playing ? (
    <VideoEmbed
      url={sourceUrl}
      platform={platform}
      title={video.title}
      layout={layout}
      autoplay={platform === 'youtube'}
      frameless
    />
  ) : null;

  const thumbButton = (
    <button
      onClick={() => setPlaying(true)}
      className="relative block h-full w-full"
      aria-label={`Play ${video.title}`}
    >
      {thumbnail ? (
        <img
          src={thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={() => setThumbnailFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#111] text-sm font-medium text-white">
          {platform === 'tiktok' ? 'TikTok' : 'Video'}
        </div>
      )}
      <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/40">
        <div
          className={`flex items-center justify-center rounded-full bg-[#F5C400] ${
            layout === 'list' ? 'h-12 w-12' : 'h-16 w-16'
          }`}
        >
          <div
            className={`ml-1 h-0 w-0 border-b-transparent border-l-white border-t-transparent ${
              layout === 'list'
                ? 'border-b-[8px] border-l-[14px] border-t-[8px]'
                : 'border-b-[10px] border-l-[18px] border-t-[10px]'
            }`}
          />
        </div>
      </div>
    </button>
  );

  const frame = (
    <div className={frameClass}>
      {playing && embedUrl ? player : thumbButton}
    </div>
  );

  const metaLine = `${getVideoGroupLabel(getVideoGroup(video))} · ${
    platform === 'tiktok' ? 'TikTok' : 'YouTube'
  } · ${new Date(video.date || video.createdAt).toLocaleDateString()}`;

  if (layout === 'list') {
    return (
      <article className="group flex items-start gap-6">
        {frame}
        <div>
          <h3 className="mb-2 text-xl font-semibold transition-colors group-hover:text-[#F5C400]">
            {video.title}
          </h3>
          <p className="mb-3 text-sm text-[#333333]">{metaLine}</p>
          {video.description && <p className="line-clamp-2 text-gray-600">{video.description}</p>}
        </div>
      </article>
    );
  }

  return (
    <article className={`group ${platform === 'tiktok' ? 'flex flex-col items-center' : ''}`}>
      {frame}
      <h3
        className={`mt-4 font-semibold transition-colors group-hover:text-[#F5C400] ${
          platform === 'tiktok' ? 'w-full max-w-[325px] text-center' : ''
        }`}
      >
        {video.title}
      </h3>
      <div className={`mt-1 text-sm text-[#333333] ${platform === 'tiktok' ? 'w-full max-w-[325px] text-center' : ''}`}>
        {metaLine}
      </div>
    </article>
  );
}
