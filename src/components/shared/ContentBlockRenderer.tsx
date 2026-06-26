import type { ContentBlock } from '@/types/content';
import { Link } from 'react-router';
import PullQuote from './PullQuote';
import OptimizedImage from './OptimizedImage';

interface Props {
  blocks: ContentBlock[];
  campaigns?: { id: string; slug: string; title: string }[];
}

function getYoutubeId(value: string) {
  const input = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;

  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      return url.pathname.split('/').filter(Boolean)[0] || null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') return url.searchParams.get('v');

      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        return parts[1] || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function getYoutubeEmbed(url: string) {
  const id = getYoutubeId(url);
  if (!id) return null;

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });

  if (typeof window !== 'undefined') {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

function getTikTokEmbed(url: string) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? `https://www.tiktok.com/embed/v2/${match[1]}` : null;
}

function getVideoEmbed(url: string, platform?: string) {
  if (platform === 'tiktok' || url.includes('tiktok.com')) return getTikTokEmbed(url);
  return getYoutubeEmbed(url);
}

export default function ContentBlockRenderer({ blocks, campaigns = [] }: Props) {
  return (
    <div className="article-body space-y-8">
      {blocks.map((block) => {
        switch (block.type) {
          case 'paragraph':
          case 'richText':
            return (
              <p key={block.id} className="text-lg leading-relaxed text-[#333]">
                {String(block.data.text ?? '')}
              </p>
            );
          case 'heading':
            return (
              <h2 key={block.id} className="text-2xl md:text-3xl font-bold mt-12 mb-4">
                {String(block.data.text ?? '')}
              </h2>
            );
          case 'pullQuote':
            return (
              <PullQuote
                key={block.id}
                text={String(block.data.text ?? '')}
                author={block.data.author ? String(block.data.author) : undefined}
                role={block.data.role ? String(block.data.role) : undefined}
              />
            );
          case 'imageWithCaption':
          case 'image':
            return (
              <figure key={block.id} className="my-10">
                <OptimizedImage
                  src={String(block.data.src ?? '')}
                  alt={String(block.data.alt ?? '')}
                  width={1200}
                  className="w-full rounded-2xl"
                />
                {block.data.caption ? (
                  <figcaption className="article-caption mt-3">{String(block.data.caption)}</figcaption>
                ) : null}
              </figure>
            );
          case 'videoEmbed':
            const videoUrl = String(block.data.url ?? block.data.youtubeUrl ?? '');
            const embedUrl = getVideoEmbed(
              videoUrl,
              block.data.platform ? String(block.data.platform) : undefined
            );

            return (
              <figure key={block.id} className="my-10">
                {embedUrl ? (
                  <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                    <iframe
                      src={embedUrl}
                      title="Video"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <a href={videoUrl} target="_blank" rel="noreferrer" className="text-[#F5C400] underline">
                    Watch video
                  </a>
                )}
                {block.data.caption ? (
                  <figcaption className="article-caption mt-3">{String(block.data.caption)}</figcaption>
                ) : null}
              </figure>
            );
          case 'statisticBlock': {
            const stats = (block.data.stats as { value: string; label: string }[]) ?? [];
            return (
              <div key={block.id} className="grid grid-cols-3 gap-4 my-10 p-6 bg-[#F4F4F2] rounded-2xl">
                {stats.map((s, i) => (
                  <div key={i} className="text-center">
                    <div className="text-3xl font-bold text-[#F5C400]">{s.value}</div>
                    <div className="text-sm text-[#333333] mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            );
          }
          case 'donationCta': {
            const campaignId = String(block.data.campaignId ?? '');
            const campaign = campaigns.find((c) => c.id === campaignId);
            const heading = String(block.data.heading ?? block.data.text ?? 'Support this work');
            const description = String(block.data.description ?? '');
            const buttonText = String(block.data.buttonText ?? 'Donate Now');
            return (
              <div key={block.id} className="my-10 p-8 bg-[#050505] rounded-2xl text-white">
                <h3 className="text-2xl font-bold mb-3">{heading}</h3>
                {description ? <p className="text-white/80 text-base mb-5">{description}</p> : null}
                <Link
                  to={campaign ? `/campaigns/${campaign.slug}` : '/donate'}
                  className="btn-primary inline-flex"
                >
                  {buttonText}
                </Link>
              </div>
            );
          }
          case 'timelineBlock': {
            const items = (block.data.items as { date: string; title: string; desc: string }[]) ?? [];
            return (
              <div key={block.id} className="my-10 space-y-6 border-l-2 border-[#F5C400] pl-6">
                {items.map((item, i) => (
                  <div key={i}>
                    <div className="text-sm font-semibold text-[#F5C400]">{item.date}</div>
                    <div className="font-bold text-lg">{item.title}</div>
                    <div className="text-[#333333]">{item.desc}</div>
                  </div>
                ))}
              </div>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
}
