export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_MEDIA_BYTES = 3 * 1024 * 1024; // 3 MB decoded (fits safely under Vercel 4.5 MB limit)

export interface InspectedImage {
  mimeType: AllowedImageMime;
  ext: 'jpg' | 'png' | 'webp' | 'avif';
  width: number | null;
  height: number | null;
  sizeBytes: number;
}

export class MediaValidationError extends Error {
  readonly status = 400;
  constructor(message: string) {
    super(message);
    this.name = 'MediaValidationError';
  }
}

function sniffMimeFromBuffer(buf: Buffer): AllowedImageMime | null {
  if (buf.length < 12) return null;

  // Reject HTML / SVG / scripts / executables disguised as images
  const headText = buf.subarray(0, Math.min(buf.length, 256)).toString('utf8').trimStart().toLowerCase();
  if (
    headText.startsWith('<svg') ||
    headText.startsWith('<?xml') ||
    headText.startsWith('<!doctype') ||
    headText.startsWith('<html') ||
    headText.startsWith('<script')
  ) {
    return null;
  }
  // ELF / PE / Mach-O / Shebang
  if (
    (buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) ||
    (buf[0] === 0x4d && buf[1] === 0x5a) ||
    (buf[0] === 0x23 && buf[1] === 0x21)
  ) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // AVIF: ISO BMFF ....ftypavif / ....ftypavis
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') {
      return 'image/avif';
    }
  }

  return null;
}

function mimeToExt(mime: AllowedImageMime): InspectedImage['ext'] {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/avif':
      return 'avif';
  }
}

function parsePngDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  if (buf.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width > 0 && height > 0 && width <= 25000 && height <= 25000) {
    return { width, height };
  }
  return null;
}

function parseJpegDimensions(buf: Buffer): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) break;
    const marker = buf[offset + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const segmentLength = buf.readUInt16BE(offset + 2);
    if (segmentLength < 2 || offset + 2 + segmentLength > buf.length) break;

    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);

    if (isSof && offset + 9 <= buf.length) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      if (width > 0 && height > 0) {
        return { width, height };
      }
      return null;
    }
    offset += 2 + segmentLength;
  }
  return null;
}

function parseWebpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8 ' && buf.length >= 30) {
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      if (width > 0 && height > 0) return { width, height };
    }
  } else if (chunk === 'VP8L' && buf.length >= 25) {
    if (buf[20] === 0x2f) {
      const b0 = buf[21];
      const b1 = buf[22];
      const b2 = buf[23];
      const b3 = buf[24];
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      if (width > 0 && height > 0) return { width, height };
    }
  } else if (chunk === 'VP8X' && buf.length >= 30) {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    if (width > 0 && height > 0) return { width, height };
  }
  return null;
}

function normalizeClaimedMime(mime?: string): string {
  const clean = (mime || '').trim().toLowerCase();
  if (clean === 'image/jpg') return 'image/jpeg';
  return clean;
}

export function validateAndInspectImage(
  buffer: Buffer,
  claimedMime?: string,
  hints?: { width?: number | null; height?: number | null }
): InspectedImage {
  if (!buffer || buffer.length === 0) {
    throw new MediaValidationError('Uploaded image payload is empty.');
  }
  if (buffer.length > MAX_MEDIA_BYTES) {
    throw new MediaValidationError(
      `Image exceeds maximum permitted size (${Math.round(MAX_MEDIA_BYTES / (1024 * 1024))} MB).`
    );
  }

  const detectedMime = sniffMimeFromBuffer(buffer);
  if (!detectedMime) {
    throw new MediaValidationError(
      'Unsupported or unsafe file signature. Allowed formats: JPEG, PNG, WebP, and AVIF.'
    );
  }

  const normalizedClaim = normalizeClaimedMime(claimedMime);
  if (normalizedClaim && normalizedClaim !== detectedMime) {
    throw new MediaValidationError(
      `File content (${detectedMime}) does not match declared MIME type (${claimedMime}).`
    );
  }

  let dims: { width: number; height: number } | null = null;
  if (detectedMime === 'image/png') dims = parsePngDimensions(buffer);
  else if (detectedMime === 'image/jpeg') dims = parseJpegDimensions(buffer);
  else if (detectedMime === 'image/webp') dims = parseWebpDimensions(buffer);
  else if (detectedMime === 'image/avif') {
    const hw = hints?.width;
    const hh = hints?.height;
    if (
      typeof hw === 'number' &&
      typeof hh === 'number' &&
      Number.isInteger(hw) &&
      Number.isInteger(hh) &&
      hw >= 1 &&
      hw <= 16000 &&
      hh >= 1 &&
      hh <= 16000
    ) {
      dims = { width: hw, height: hh };
    }
  }

  if (detectedMime !== 'image/avif' && !dims) {
    throw new MediaValidationError('Unable to read valid image dimensions from file header.');
  }

  return {
    mimeType: detectedMime,
    ext: mimeToExt(detectedMime),
    width: dims?.width ?? null,
    height: dims?.height ?? null,
    sizeBytes: buffer.length,
  };
}
