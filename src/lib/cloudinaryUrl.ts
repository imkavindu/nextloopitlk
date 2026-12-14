export type CloudinaryPreset = 'thumbnail' | 'card' | 'article' | 'og' | 'original';

const PRESET_TRANSFORMS: Record<Exclude<CloudinaryPreset, 'original'>, string> = {
  thumbnail: 'f_auto,q_auto,w_480,c_limit',
  card: 'f_auto,q_auto,w_960,c_limit',
  article: 'f_auto,q_auto,w_1400,c_limit',
  og: 'f_auto,q_auto,w_1200,h_630,c_fill,g_auto',
};

/**
 * Applies a controlled set of Cloudinary delivery transformations
 * (`f_auto, q_auto`, bounded widths) without mutating non-Cloudinary URLs.
 * Use `'original'` to preserve exact crisp quality for screenshots and logos.
 */
export function optimizeCloudinaryUrl(
  url: string | null | undefined,
  preset: CloudinaryPreset = 'card'
): string {
  if (!url) return '';
  if (preset === 'original') return url;

  const marker = '/image/upload/';
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(marker)) {
    return url;
  }

  const idx = url.indexOf(marker);
  const prefix = url.slice(0, idx + marker.length);
  const suffix = url.slice(idx + marker.length);

  // Avoid double-transforming if a transformation segment is already present
  const firstSegment = suffix.split('/')[0] || '';
  if (firstSegment.includes('f_auto') || firstSegment.includes('w_')) {
    return url;
  }

  return `${prefix}${PRESET_TRANSFORMS[preset]}/${suffix}`;
}
