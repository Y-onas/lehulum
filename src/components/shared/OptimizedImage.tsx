import type { ImgHTMLAttributes } from 'react';
import { optimizeImageSrc, type ImageOptimizeOptions } from '@/lib/image';

type OptimizedImageProps = ImgHTMLAttributes<HTMLImageElement> &
  ImageOptimizeOptions & {
    src: string;
    /** Above-the-fold / LCP image */
    priority?: boolean;
  };

export default function OptimizedImage({
  src,
  width,
  priority = false,
  alt = '',
  loading,
  decoding = 'async',
  fetchPriority,
  ...rest
}: OptimizedImageProps) {
  const optimizedSrc = optimizeImageSrc(src, { width });

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      loading={loading ?? (priority ? 'eager' : 'lazy')}
      decoding={decoding}
      fetchPriority={fetchPriority ?? (priority ? 'high' : undefined)}
      {...rest}
    />
  );
}
