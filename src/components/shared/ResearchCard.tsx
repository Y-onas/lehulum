import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Calendar, FileText } from 'lucide-react';
import type { SectionPost } from '@/types/content';
import { optimizeImageSrc } from '@/lib/image';
import { authorNames, formatResearchDate, getResearchSource } from '@/lib/research';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function previewImageSrc(imageUrl?: string): string | undefined {
  if (!imageUrl) return undefined;

  const optimized = optimizeImageSrc(imageUrl, { width: 320 });
  if (optimized) return optimized;

  if (/^https?:\/\//i.test(imageUrl)) {
    return `${API_BASE}/link-preview/image?url=${encodeURIComponent(imageUrl)}`;
  }

  return imageUrl;
}

interface ResearchCardProps {
  post: SectionPost;
  compact?: boolean;
}

interface PreviewState {
  imageUrl?: string;
  description?: string;
  loading: boolean;
}

const THUMB = {
  default: { w: 120, h: 160, className: 'h-[160px] w-[120px]' },
  compact: { w: 88, h: 118, className: 'h-[118px] w-[88px]' },
} as const;

function PreviewThumbnail({
  imageUrl,
  loading,
  compact,
}: {
  imageUrl?: string;
  loading: boolean;
  compact: boolean;
}) {
  const size = compact ? THUMB.compact : THUMB.default;

  if (imageUrl) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm ${size.className}`}
      >
        <img
          src={previewImageSrc(imageUrl)}
          alt=""
          width={size.w}
          height={size.h}
          className="h-full w-full object-contain object-top"
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className={`shrink-0 animate-pulse rounded-md border border-gray-200 bg-[#F4F4F2] ${size.className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-md border border-dashed border-gray-200 bg-[#F4F4F2] text-gray-300 ${size.className}`}
    >
      <FileText size={compact ? 20 : 24} />
    </div>
  );
}

export default function ResearchCard({ post, compact = false }: ResearchCardProps) {
  const source = getResearchSource(post);
  const date = formatResearchDate(post.publishedDate || post.createdAt);
  const authors = authorNames(post);
  const manualImageUrl = useMemo(
    () => post.previewImageUrl?.trim() || undefined,
    [post.previewImageUrl],
  );

  const [fetchedPreview, setFetchedPreview] = useState<PreviewState>({
    imageUrl: undefined,
    description: post.previewDescription,
    loading: false,
  });

  useEffect(() => {
    if (manualImageUrl || !post.publicationUrl) {
      setFetchedPreview((current) => ({ ...current, loading: false }));
      return;
    }

    let cancelled = false;
    setFetchedPreview((current) => ({ ...current, loading: true }));

    fetch(`${API_BASE}/link-preview?url=${encodeURIComponent(post.publicationUrl)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.data) return;
        setFetchedPreview({
          imageUrl: json.data.imageUrl || undefined,
          description: json.data.description || post.previewDescription || undefined,
          loading: false,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedPreview((current) => ({
            ...current,
            loading: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [manualImageUrl, post.publicationUrl, post.previewDescription]);

  const imageUrl = manualImageUrl || fetchedPreview.imageUrl;
  const loadingPreview = !manualImageUrl && fetchedPreview.loading;

  const cardClass = `group block rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:border-[#F5C400]/50 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] ${
    compact ? 'p-4' : 'p-5 sm:p-6'
  }`;

  const body = (
    <>
      <p className={`font-semibold text-[#F5C400] ${compact ? 'text-xs mb-2' : 'text-sm mb-2'}`}>
        {source}
      </p>

      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 flex flex-col">
          <h3
            className={`font-bold text-[#050505] leading-snug ${
              compact ? 'text-sm mb-1 line-clamp-2' : 'text-base sm:text-lg mb-1.5 line-clamp-3'
            }`}
          >
            {post.title}
          </h3>

          {authors && (
            <p
              className={`mt-1 font-normal text-[#333333]/65 leading-relaxed ${
                compact ? 'text-xs line-clamp-2' : 'text-[0.9375rem] line-clamp-2'
              }`}
            >
              {authors}
            </p>
          )}

          <div
            className={`mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 ${
              compact ? 'text-xs' : 'text-sm'
            }`}
          >
            {date && (
              <span className="inline-flex items-center gap-1 text-[#333333]/60">
                <Calendar size={compact ? 12 : 14} />
                {date}
              </span>
            )}
            {post.publicationUrl && (
              <span className="inline-flex items-center gap-1 font-medium text-[#050505] group-hover:text-[#F5C400] transition-colors">
                View Research
                <ExternalLink size={compact ? 12 : 14} />
              </span>
            )}
          </div>
        </div>

        <PreviewThumbnail
          imageUrl={imageUrl}
          loading={loadingPreview}
          compact={compact}
        />
      </div>
    </>
  );

  if (!post.publicationUrl) {
    return <article className={cardClass.replace('group block ', '')}>{body}</article>;
  }

  return (
    <a
      href={post.publicationUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClass}
    >
      {body}
    </a>
  );
}
