import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
  canonicalUrl?: string | null;
  type?: 'website' | 'article';
  ogTitle?: string | null;
  ogDescription?: string | null;
  image?: string | null;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>> | null;
  noIndex?: boolean;
}

const BASE_URL = 'https://www.nextloopit.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  const el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function resolveAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const cleanPath = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${BASE_URL}${cleanPath}`;
}

export function SEOHead({
  title,
  description,
  path = '/',
  canonicalUrl: canonicalOverride,
  type = 'website',
  ogTitle,
  ogDescription,
  image,
  jsonLd,
  noIndex = false,
}: SEOHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes('NextLoop IT')
      ? title
      : `${title} | NextLoop IT (Pvt) Ltd`;
    const canonicalHref = canonicalOverride?.trim()
      ? resolveAbsoluteUrl(canonicalOverride.trim())
      : `${BASE_URL}${path === '/' ? '/' : path}`;
    const resolvedOgTitle = ogTitle?.trim() || fullTitle;
    const resolvedOgDesc = ogDescription?.trim() || description;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow, noarchive' : 'index, follow'
    );
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', resolvedOgTitle);
    upsertMeta('property', 'og:description', resolvedOgDesc);
    upsertMeta('property', 'og:url', canonicalHref);
    upsertMeta('name', 'twitter:title', resolvedOgTitle);
    upsertMeta('name', 'twitter:description', resolvedOgDesc);

    if (image && image.trim()) {
      const absImage = resolveAbsoluteUrl(image.trim());
      upsertMeta('property', 'og:image', absImage);
      upsertMeta('name', 'twitter:image', absImage);
      upsertMeta('name', 'twitter:card', 'summary_large_image');
    } else {
      removeMeta('property', 'og:image');
      removeMeta('name', 'twitter:image');
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!noIndex) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalHref;
    } else if (canonical) {
      canonical.remove();
    }

    document
      .querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"][data-seo-jsonld="true"]')
      .forEach((el) => el.remove());

    if (jsonLd && !noIndex) {
      const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      for (const item of items) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-jsonld', 'true');
        script.textContent = JSON.stringify(item);
        document.head.appendChild(script);
      }
    }

    return () => {
      document
        .querySelectorAll<HTMLScriptElement>(
          'script[type="application/ld+json"][data-seo-jsonld="true"]'
        )
        .forEach((el) => el.remove());
    };
  }, [title, description, path, canonicalOverride, type, ogTitle, ogDescription, image, jsonLd, noIndex]);

  return null;
}
