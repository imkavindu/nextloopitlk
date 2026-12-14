import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export type StorageMode = 'r2' | 'local' | 'unconfigured';

export class StorageUnavailableError extends Error {
  readonly status = 503;
  constructor(message: string) {
    super(message);
    this.name = 'StorageUnavailableError';
  }
}

interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || '';
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || '';
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || '';
  const bucketName = process.env.R2_BUCKET_NAME?.trim() || '';
  const publicUrl = process.env.R2_PUBLIC_URL?.trim() || '';

  if (accountId && accessKeyId && secretAccessKey && bucketName && publicUrl) {
    return {
      accountId,
      accessKeyId,
      secretAccessKey,
      bucketName,
      publicUrl: publicUrl.replace(/\/+$/, ''),
    };
  }
  return null;
}

export function isR2Configured(): boolean {
  return getR2Config() !== null;
}

export function getStorageMode(): StorageMode {
  if (isR2Configured()) return 'r2';
  if (!process.env.VERCEL) return 'local';
  return 'unconfigured';
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function getSigningKey(secretAccessKey: string, dateStamp: string, region: string, service: string): Buffer {
  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  return hmacSha256(kService, 'aws4_request');
}

function encodeS3Path(objectPath: string): string {
  return objectPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

async function signedR2Request(params: {
  config: R2Config;
  method: 'PUT' | 'DELETE';
  storageKey: string;
  body?: Buffer;
  contentType?: string;
}): Promise<Response> {
  const { config, method, storageKey, body, contentType } = params;
  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeURIComponent(config.bucketName)}/${encodeS3Path(storageKey)}`;
  const endpoint = `https://${host}${canonicalUri}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const payloadHash = sha256Hex(body ?? Buffer.alloc(0));

  const headerPairs: Array<[string, string]> = [
    ['host', host],
    ['x-amz-content-sha256', payloadHash],
    ['x-amz-date', amzDate],
  ];
  if (contentType) {
    headerPairs.push(['content-type', contentType]);
  }
  headerPairs.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = headerPairs.map(([k, v]) => `${k}:${v}\n`).join('');
  const signedHeaders = headerPairs.map(([k]) => k).join(';');

  const canonicalRequest = [
    method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const signingKey = getSigningKey(config.secretAccessKey, dateStamp, region, service);
  const signature = crypto
    .createHmac('sha256', signingKey)
    .update(stringToSign, 'utf8')
    .digest('hex');

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders: Record<string, string> = {
    Authorization: authorization,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (contentType) {
    fetchHeaders['Content-Type'] = contentType;
  }

  return fetch(endpoint, {
    method,
    headers: fetchHeaders,
    body: body ? new Uint8Array(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
}

const LOCAL_UPLOAD_ROOT = path.resolve(process.cwd(), 'public', 'uploads');

function resolveLocalPath(storageKey: string): string {
  const cleanKey = storageKey.replace(/^\/+/, '');
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, cleanKey);
  if (!fullPath.startsWith(LOCAL_UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid media storage key path.');
  }
  return fullPath;
}

export async function putMediaObject(params: {
  storageKey: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ url: string; mode: StorageMode }> {
  const mode = getStorageMode();
  if (mode === 'unconfigured') {
    throw new StorageUnavailableError(
      'Object storage is not configured for serverless deployment. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL.'
    );
  }

  if (mode === 'r2') {
    const config = getR2Config()!;
    const res = await signedR2Request({
      config,
      method: 'PUT',
      storageKey: params.storageKey,
      body: params.buffer,
      contentType: params.contentType,
    });
    if (!res.ok) {
      throw new Error(`Cloudflare R2 upload failed (HTTP ${res.status}).`);
    }
    return {
      url: `${config.publicUrl}/${params.storageKey.replace(/^\/+/, '')}`,
      mode: 'r2',
    };
  }

  const targetPath = resolveLocalPath(params.storageKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, params.buffer);
  return {
    url: `/uploads/${params.storageKey.replace(/^\/+/, '')}`,
    mode: 'local',
  };
}

export async function deleteMediaObject(storageKey: string): Promise<void> {
  const r2Config = getR2Config();
  if (r2Config) {
    const res = await signedR2Request({
      config: r2Config,
      method: 'DELETE',
      storageKey,
    });
    if (!res.ok && res.status !== 404) {
      throw new Error(`Cloudflare R2 delete failed (HTTP ${res.status}).`);
    }
    return;
  }

  if (process.env.VERCEL) {
    throw new StorageUnavailableError(
      'Object storage is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL.'
    );
  }

  try {
    const targetPath = resolveLocalPath(storageKey);
    await fs.unlink(targetPath);
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
      throw err;
    }
  }
}
