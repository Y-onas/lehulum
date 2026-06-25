import { useState } from 'react';
import type { Video } from '@/types/content';

function ytId(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/)([^&]+)/);
  return m?.[1] ?? '';
}

export default function VideoCard({ video, layout = 'grid' }: { video: Video; layout?: 'grid' | 'list' }) {
  const [playing, setPlaying] = useState(false);
  const id = ytId(video.youtubeUrl);

  if (layout === 'list') {
    return (
      <article className="group flex gap-6 items-start">
        <div className="relative rounded-lg overflow-hidden aspect-video bg-black w-80 flex-shrink-0">
          {playing ? (
            <iframe
              src={`https://www.youtube.com/embed/${id}?autoplay=1`}
              title={video.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              onClick={() => setPlaying(true)}
              className="relative w-full h-full block"
              aria-label={`Play ${video.title}`}
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                <div className="w-12 h-12 rounded-full bg-[#F5C400] flex items-center justify-center">
                  <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1" />
                </div>
              </div>
            </button>
          )}
        </div>
        <div>
          <h3 className="text-xl font-semibold group-hover:text-[#F5C400] transition-colors mb-2">{video.title}</h3>
          <p className="text-sm text-[#333333] mb-3">{video.category} · {new Date(video.date || video.created_at).toLocaleDateString()}</p>
          {video.description && (
            <p className="text-gray-600 line-clamp-2">{video.description}</p>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="group">
      <div className="relative rounded-2xl overflow-hidden aspect-video bg-black">
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=1`}
            title={video.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            onClick={() => setPlaying(true)}
            className="relative w-full h-full block"
            aria-label={`Play ${video.title}`}
          >
            <img
              src={video.thumbnail}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
              <div className="w-16 h-16 rounded-full bg-[#F5C400] flex items-center justify-center">
                <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1" />
              </div>
            </div>
          </button>
        )}
      </div>
      <h3 className="mt-4 font-semibold group-hover:text-[#F5C400] transition-colors">{video.title}</h3>
      <p className="text-sm text-[#333333] mt-1">{video.category} · {new Date(video.date || video.created_at).toLocaleDateString()}</p>
    </article>
  );
}
