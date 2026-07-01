import {
  getVideoEmbedUrl,
  getVideoFrameClass,
  resolveVideoPlatform,
  type VideoPlatform,
} from '@/lib/video-url';

interface VideoEmbedProps {
  url: string;
  platform?: VideoPlatform | string;
  title?: string;
  layout?: 'grid' | 'list' | 'article';
  autoplay?: boolean;
  className?: string;
  /** Render only the iframe (parent must provide sized container). */
  frameless?: boolean;
}

export default function VideoEmbed({
  url,
  platform: platformProp,
  title = 'Video',
  layout = 'grid',
  autoplay = false,
  className = '',
  frameless = false,
}: VideoEmbedProps) {
  const platform = resolveVideoPlatform(url, platformProp);
  const embedUrl = getVideoEmbedUrl(url, platform);

  if (!embedUrl) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="text-[#F5C400] underline">
        Watch on {platform === 'tiktok' ? 'TikTok' : 'YouTube'}
      </a>
    );
  }

  const src =
    autoplay && platform === 'youtube'
      ? `${embedUrl}${embedUrl.includes('?') ? '&' : '?'}autoplay=1`
      : embedUrl;

  const iframe = (
    <iframe
      src={src}
      title={title}
      className={`absolute inset-0 h-full w-full border-0 ${frameless ? className : ''}`.trim()}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      loading="lazy"
    />
  );

  if (frameless) return iframe;

  const frameClass = `${getVideoFrameClass(platform, layout)} ${className}`.trim();
  return <div className={frameClass}>{iframe}</div>;
}
