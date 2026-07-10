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

/** MIME types some OS/browsers use instead of standard image types (especially on Windows). */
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

// Explicit extensions plus "all files" wildcard so Windows can pick HEIC.
// Validation still runs in isAllowedImageFile().
export const IMAGE_UPLOAD_ACCEPT = [
  ...SUPPORTED_IMAGE_EXTENSIONS.map((ext) => `.${ext}`),
  '*/*',
].join(',');

export function isHeicFile(file: File): boolean {
  if (/\.heic$/i.test(file.name) || /\.heif$/i.test(file.name)) return true;
  const mime = file.type.toLowerCase();
  return mime.includes('heic') || mime.includes('heif');
}

/** True when the file is a supported image (extension checked first for Windows HEIC). */
export function isAllowedImageFile(file: File): boolean {
  if (IMAGE_EXTENSION.test(file.name)) return true;

  const mime = file.type.trim().toLowerCase();
  if (!mime || mime === 'application/octet-stream') return false;
  if (mime.startsWith('image/')) return true;
  if (EXTRA_IMAGE_MIME_TYPES.has(mime)) return true;
  if (mime.includes('heic') || mime.includes('heif')) return true;
  return false;
}

export function getImageUploadRejectReason(file: File): string | null {
  if (isAllowedImageFile(file)) return null;
  const mime = file.type || 'unknown type';
  return `"${file.name}" (${mime}) is not supported. Allowed: ${IMAGE_UPLOAD_LABEL}.`;
}

/** Convert iPhone HEIC/HEIF to JPEG in the browser before upload (storage-agnostic). */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;

  try {
    const { default: heic2any } = await import('heic2any');
    const converted = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.9,
    });
    const jpegBlob = Array.isArray(converted) ? converted[0] : converted;
    const jpegName = file.name.replace(/\.(heic|heif)$/i, '.jpg') || 'upload.jpg';
    return new File([jpegBlob], jpegName, { type: 'image/jpeg' });
  } catch (error) {
    console.error('HEIC conversion failed:', error);
    throw new Error(
      'Could not read this HEIC photo. Try saving it as JPG on your phone, or pick "All files" in the file dialog.',
    );
  }
}
