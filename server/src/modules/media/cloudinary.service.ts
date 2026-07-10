import { v2 as cloudinary } from 'cloudinary';
import { validateEnv } from '../../config/env.js';

const env = validateEnv();

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export interface CloudinaryUploadResult {
  public_id: string;
  url: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  resource_type: string;
}

/** Resize + compress on upload so phone photos are not stored/served at full resolution. */
const UPLOAD_OPTIONS = {
  resource_type: 'image' as const,
  allowed_formats: [
    'jpg',
    'jpeg',
    'jfif',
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
  ] as const,
  quality: 'auto:good',
  fetch_format: 'auto',
  transformation: [{ width: 2400, height: 2400, crop: 'limit' }],
};

/** Delivery URL with Cloudinary auto format/quality and width cap. */
export function cloudinaryDeliveryUrl(secureUrl: string, width = 1600): string {
  if (!secureUrl.includes('res.cloudinary.com')) return secureUrl;
  if (secureUrl.includes('/upload/f_auto')) return secureUrl;

  const marker = '/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;

  const transform = `f_auto,q_auto,w_${width},c_limit,dpr_auto`;
  return `${secureUrl.slice(0, idx + marker.length)}${transform}/${secureUrl.slice(idx + marker.length)}`;
}

export async function uploadImage(
  fileBuffer: Buffer,
  folder: string = 'cms'
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        ...UPLOAD_OPTIONS,
        folder,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result as CloudinaryUploadResult);
      }
    );

    uploadStream.end(fileBuffer);
  });
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export { cloudinary };
