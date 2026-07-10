export type ImageOptimizeOptions = {
  /** Max display width — used for Cloudinary transforms */
  width?: number;
};

export const IMAGE_WIDTHS = {
  thumb: 128,
  avatar: 256,
  card: 600,
  content: 800,
  hero: 1600,
  full: 1920,
} as const;

const CLOUDINARY_HOST = 'res.cloudinary.com';

export function isCloudinaryUrl(src: string): boolean {
  return src.includes(CLOUDINARY_HOST);
}

function toWebpPath(src: string): string {
  if (/\.webp$/i.test(src)) return src;
  return src.replace(/\.(png|jpe?g)$/i, '.webp');
}

function encodeLocalImagePath(src: string): string {
  const [path, query] = src.split('?');
  const encoded = path
    .split('/')
    .map((segment, index) => (index === 0 ? segment : encodeURIComponent(segment)))
    .join('/');
  return query ? `${encoded}?${query}` : encoded;
}

function optimizeCloudinaryUrl(url: string, { width = IMAGE_WIDTHS.hero }: ImageOptimizeOptions): string {
  if (url.includes('/upload/f_auto')) return url;

  const uploadMarker = '/upload/';
  const idx = url.indexOf(uploadMarker);
  if (idx === -1) return url;

  const transform = `f_auto,q_auto,w_${width},c_limit,dpr_auto`;
  return `${url.slice(0, idx + uploadMarker.length)}${transform}/${url.slice(idx + uploadMarker.length)}`;
}

/**
 * Returns a browser-friendly image URL.
 * - Local /images/* → prefers matching .webp (generated at build time)
 * - Cloudinary → f_auto,q_auto,width limit (works for admin uploads too)
 */
export function optimizeImageSrc(
  src: string | undefined | null,
  options: ImageOptimizeOptions = {},
): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';

  if (isCloudinaryUrl(trimmed)) {
    return optimizeCloudinaryUrl(trimmed, options);
  }

  if (trimmed.startsWith('/images/')) {
    return encodeLocalImagePath(toWebpPath(trimmed));
  }

  return trimmed;
}
