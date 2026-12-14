import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p',
  'br',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'blockquote',
  'pre',
  'code',
  'ul',
  'ol',
  'li',
  'hr',
  'a',
  'img',
];

const ALLOWED_ATTRIBUTES: sanitizeHtml.IOptions['allowedAttributes'] = {
  a: ['href', 'target', 'rel'],
  img: ['src', 'alt', 'width', 'height'],
};

/**
 * Sanitizes rich-text editorial HTML on the server before storage and rendering.
 * Strips scripts, inline event handlers, dangerous schemes (javascript:/data:),
 * and enforces rel="noopener noreferrer" on external links.
 */
export function sanitizeEditorialHtml(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml || '', {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
      a: ['http', 'https', 'mailto'],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const nextAttribs = { ...attribs };
        if (nextAttribs.href && nextAttribs.href.startsWith('//')) {
          delete nextAttribs.href;
        }
        if (nextAttribs.target === '_blank') {
          nextAttribs.rel = 'noopener noreferrer';
        }
        return { tagName, attribs: nextAttribs };
      },
    },
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

/**
 * Validates that a URL is either an http(s) URL or a safe local relative path (/...).
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
