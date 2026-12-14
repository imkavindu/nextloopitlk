import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';

export interface ParsedFeedItem {
  externalId: string | null;
  sourceUrl: string;
  title: string;
  rawExcerpt: string;
  authorName: string | null;
  publishedAt: Date | null;
}

export class FeedValidationError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'FeedValidationError';
    this.status = status;
  }
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true; // 0.0.0.0/8, 10.0.0.0/8, 127.0.0.0/8
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 192 && b === 0) return true; // 192.0.0.0/24 & TEST-NET
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, '').split('%')[0].toLowerCase();
  const ver = net.isIP(clean);
  if (ver === 4) {
    return isPrivateOrReservedIpv4(clean);
  }
  if (ver === 6) {
    if (clean === '::' || clean === '::1') return true;
    if (clean.startsWith('fc') || clean.startsWith('fd')) return true; // ULA fc00::/7
    if (
      clean.startsWith('fe8') ||
      clean.startsWith('fe9') ||
      clean.startsWith('fea') ||
      clean.startsWith('feb')
    ) {
      return true; // Link-local fe80::/10
    }
    if (clean.startsWith('ff')) return true; // Multicast
    if (clean.startsWith('::ffff:')) {
      const mapped = clean.slice('::ffff:'.length);
      if (net.isIP(mapped) === 4) return isPrivateOrReservedIpv4(mapped);
    }
    return false;
  }
  return true;
}

/**
 * Validates that a URL targets a public external host (SSRF defense).
 */
export async function assertSafeFeedUrl(
  rawUrl: string,
  options: { requireHttps?: boolean; skipDns?: boolean } = {}
): Promise<URL> {
  const requireHttps = options.requireHttps ?? true;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new FeedValidationError('Invalid URL format.');
  }

  if (requireHttps && parsed.protocol !== 'https:') {
    throw new FeedValidationError('Feed URL must use HTTPS (https://).');
  }
  if (!requireHttps && parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new FeedValidationError('Source URL must use HTTP or HTTPS.');
  }
  if (parsed.username || parsed.password) {
    throw new FeedValidationError('Credentials inside feed URLs are not permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.arpa')
  ) {
    throw new FeedValidationError('Internal, local, or loopback hostnames are not permitted.');
  }

  if (net.isIP(host.replace(/^\[|\]$/g, ''))) {
    if (isPrivateOrReservedIp(host)) {
      throw new FeedValidationError('Private, loopback, or metadata IP addresses are not permitted.');
    }
    return parsed;
  }

  if (!options.skipDns) {
    try {
      const records = await dns.lookup(host, { all: true });
      if (!records || records.length === 0) {
        throw new FeedValidationError('Unable to resolve feed hostname.');
      }
      for (const rec of records) {
        if (isPrivateOrReservedIp(rec.address)) {
          throw new FeedValidationError(
            'Resolved IP address belongs to a private or reserved network.'
          );
        }
      }
    } catch (err) {
      if (err instanceof FeedValidationError) throw err;
      throw new FeedValidationError('Feed hostname failed DNS validation.');
    }
  }

  return parsed;
}

export function canonicalizeNewsUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.trim());
    const dropParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref', 'fbclid', 'gclid'];
    for (const p of dropParams) {
      u.searchParams.delete(p);
    }
    u.hash = '';
    const str = u.toString();
    return str.endsWith('/') && u.pathname !== '/' ? str.slice(0, -1) : str;
  } catch {
    return rawUrl.trim();
  }
}

export function computeNewsContentHash(title: string, sourceUrl: string): string {
  const normTitle = title.trim().toLowerCase().replace(/\s+/g, ' ');
  const normUrl = canonicalizeNewsUrl(sourceUrl).toLowerCase();
  return crypto.createHash('sha256').update(`${normTitle}::${normUrl}`).digest('hex');
}

function decodeXmlText(input: string): string {
  const noCdata = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const noTags = noCdata.replace(/<[^>]+>/g, ' ');
  return noTags
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tagName: string): string | null {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = block.match(re);
  return m ? decodeXmlText(m[1]) : null;
}

function extractAtomLink(block: string): string | null {
  const alt = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (alt?.[1]) return alt[1].trim();
  const anyHref = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyHref?.[1]) return anyHref[1].trim();
  return extractTag(block, 'link');
}

export function parseFeedXml(xmlText: string): ParsedFeedItem[] {
  const items: ParsedFeedItem[] = [];

  // RSS 2.0 <item> blocks
  const rssMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of rssMatches.slice(0, 40)) {
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link') || extractAtomLink(block);
    if (!title || !link) continue;

    const desc =
      extractTag(block, 'description') ||
      extractTag(block, 'content:encoded') ||
      extractTag(block, 'summary') ||
      '';
    const guid = extractTag(block, 'guid');
    const author = extractTag(block, 'dc:creator') || extractTag(block, 'author');
    const pubRaw = extractTag(block, 'pubDate') || extractTag(block, 'dc:date');
    const pubDate = pubRaw ? new Date(pubRaw) : null;

    items.push({
      externalId: guid ? guid.slice(0, 300) : null,
      sourceUrl: canonicalizeNewsUrl(link),
      title: title.slice(0, 240),
      rawExcerpt: desc.slice(0, 1200),
      authorName: author ? author.slice(0, 120) : null,
      publishedAt: pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate : null,
    });
  }

  if (items.length > 0) return items;

  // Atom <entry> blocks
  const atomMatches = xmlText.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  for (const block of atomMatches.slice(0, 40)) {
    const title = extractTag(block, 'title');
    const link = extractAtomLink(block);
    if (!title || !link) continue;

    const desc = extractTag(block, 'summary') || extractTag(block, 'content') || '';
    const entryId = extractTag(block, 'id');
    const author = extractTag(block, 'name') || extractTag(block, 'author');
    const pubRaw = extractTag(block, 'published') || extractTag(block, 'updated');
    const pubDate = pubRaw ? new Date(pubRaw) : null;

    items.push({
      externalId: entryId ? entryId.slice(0, 300) : null,
      sourceUrl: canonicalizeNewsUrl(link),
      title: title.slice(0, 240),
      rawExcerpt: desc.slice(0, 1200),
      authorName: author ? author.slice(0, 120) : null,
      publishedAt: pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate : null,
    });
  }

  return items;
}

const MAX_FEED_BYTES = 1024 * 1024; // 1 MB cap

export async function fetchAndParseFeed(feedUrl: string): Promise<ParsedFeedItem[]> {
  const safeUrl = await assertSafeFeedUrl(feedUrl, { requireHttps: true });

  const res = await fetch(safeUrl.toString(), {
    method: 'GET',
    redirect: 'manual',
    headers: {
      'User-Agent': 'NextLoopIT-CMS-FeedReader/1.0 (+https://www.nextloopit.com)',
      Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
    },
    signal: AbortSignal.timeout(8000),
  });

  if (res.status >= 300 && res.status < 400) {
    throw new FeedValidationError('Feed endpoint returned a redirect; please configure the canonical HTTPS feed URL directly.', 422);
  }
  if (!res.ok) {
    throw new FeedValidationError(`Feed fetch returned HTTP ${res.status}.`, 502);
  }

  const contentLen = Number(res.headers.get('content-length') || 0);
  if (contentLen > MAX_FEED_BYTES) {
    throw new FeedValidationError('Feed response exceeded 1 MB safety limit.', 413);
  }

  const text = await res.text();
  if (Buffer.byteLength(text, 'utf8') > MAX_FEED_BYTES) {
    throw new FeedValidationError('Feed XML exceeded 1 MB safety limit.', 413);
  }

  return parseFeedXml(text);
}
