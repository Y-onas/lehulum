/** Extensions Cloudinary accepts and we allow in admin uploads. */
export const SUPPORTED_IMAGE_EXTENSIONS = [
  'jpg',
  'jpeg',
  'jfif',
  'pjpeg',
  'png',
  'webp',
  'gif',
  'avif',
  'bmp',
  'tif',
  'tiff',
  'svg',
  'ico',
  'heic',
  'heif',
] as const;

/** Shown in validation toasts and uploader hints. */
export const IMAGE_UPLOAD_LABEL =
  'JPG, PNG, WebP, GIF, AVIF, BMP, TIFF, SVG, ICO, or HEIC';

const IMAGE_EXTENSION = new RegExp(
  `\\.(${SUPPORTED_IMAGE_EXTENSIONS.join('|')})$`,
  'i',
);

/** MIME types some OS/browsers use instead of image/* (especially on Windows). */
const EXTRA_IMAGE_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
  'image/avif',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/tiff',
  'image/bmp',
]);

/**
 * File-picker accept list.
 * `image/*` plus explicit extensions for formats Windows often omits from the Images filter.
 */
export const IMAGE_UPLOAD_ACCEPT = [
  'image/*',
  ...SUPPORTED_IMAGE_EXTENSIONS.map((ext) => `.${ext}`),
].join(',');

/** True when the file is a supported image (incl. HEIC/AVIF and extension-only detection). */
export function isAllowedImageFile(file: File): boolean {
  const mime = file.type.trim().toLowerCase();
  if (mime) {
    if (mime.startsWith('image/')) return true;
    if (EXTRA_IMAGE_MIME_TYPES.has(mime)) return true;
  }
  // Windows often reports HEIC/others as "" or application/octet-stream.
  return IMAGE_EXTENSION.test(file.name);
}
