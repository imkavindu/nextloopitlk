import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

export const MEDIA_FOLDERS = ['blog', 'projects', 'logos', 'seo', 'general'] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export type StorageMode = 'cloudinary' | 'unconfigured';

export class StorageUnavailableError extends Error {
  readonly status = 503;
  constructor(message: string) {
    super(message);
    this.name = 'StorageUnavailableError';
  }
}

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  rootFolder: string;
}

function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || '';
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';
  const rootFolder = (process.env.CLOUDINARY_FOLDER?.trim() || 'nextloopit').replace(/^\/+|\/+$/g, '');

  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret, rootFolder: rootFolder || 'nextloopit' };
  }
  return null;
}

export function isMediaFolder(value: unknown): value is MediaFolder {
  return typeof value === 'string' && (MEDIA_FOLDERS as readonly string[]).includes(value);
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

export function getStorageMode(): StorageMode {
  return isCloudinaryConfigured() ? 'cloudinary' : 'unconfigured';
}

function requireCloudinaryConfig(): CloudinaryConfig {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new StorageUnavailableError(
      'Cloudinary media storage is not configured. Set server environment variables CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, and CLOUDINARY_FOLDER.'
    );
  }
  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret,
    secure: true,
  });
  return cfg;
}

export interface CloudinaryUploadResult {
  publicId: string;
  assetId: string | null;
  secureUrl: string;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  folder: MediaFolder;
}

export async function uploadImageToCloudinary(params: {
  buffer: Buffer;
  folder: MediaFolder;
  ext: string;
}): Promise<CloudinaryUploadResult> {
  const cfg = requireCloudinaryConfig();
  const folderPath = `${cfg.rootFolder}/${params.folder}`;
  const generatedId = `${params.folder}-${crypto.randomUUID()}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folderPath,
        public_id: generatedId,
        overwrite: false,
        unique_filename: false,
        resource_type: 'image',
        type: 'upload',
      },
      (err, result) => {
        if (err || !result) {
          reject(
            new Error(err?.message || 'Cloudinary upload failed without a valid response.')
          );
          return;
        }
        resolve({
          publicId: result.public_id,
          assetId: result.asset_id ?? null,
          secureUrl: result.secure_url,
          format: result.format || params.ext,
          bytes: typeof result.bytes === 'number' ? result.bytes : params.buffer.length,
          width: typeof result.width === 'number' ? result.width : null,
          height: typeof result.height === 'number' ? result.height : null,
          folder: params.folder,
        });
      }
    );

    stream.end(params.buffer);
  });
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  requireCloudinaryConfig();
  const res = (await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true,
  })) as { result?: string };

  if (res?.result && res.result !== 'ok' && res.result !== 'not found') {
    throw new Error(`Cloudinary asset deletion returned unexpected status: ${res.result}`);
  }
}
