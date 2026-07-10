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
  quality: 'auto:good',
  fetch_format: 'auto',
  transformation: [{ width: 2400, height: 2400, crop: 'limit' }],
};

export async function uploadImage(
  fileBuffer: Buffer,
  folder: string = 'cms',
  _originalFilename?: string,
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
      },
    );

    uploadStream.end(fileBuffer);
  });
}

/** Fetch a remote image URL via Cloudinary (works when the app server is blocked). */
export async function uploadImageFromUrl(
  remoteUrl: string,
  folder: string = 'research-previews',
): Promise<string | null> {
  try {
    const result = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
      cloudinary.uploader.upload(
        remoteUrl,
        {
          folder,
          resource_type: 'image',
          quality: 'auto:good',
          fetch_format: 'auto',
        },
        (error, uploadResult) => {
          if (error) reject(error);
          else resolve(uploadResult as CloudinaryUploadResult);
        },
      );
    });
    return result.secure_url || null;
  } catch {
    return null;
  }
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export { cloudinary };
