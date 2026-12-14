import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  image?: string | null;
  jsonLd?: Record<string, unknown> | null;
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

function resolveAbsoluteImageUrl(image: string): string {
  if (/^https?:\/\//i.test(image)) return image;
  const cleanPath = image.startsWith('/') ? image : `/${image}`;
  return `${BASE_URL}${cleanPath}`;
}

export function SEOHead({
  title,
  description,
  path = '/',
  type = 'website',
  image,
  jsonLd,
  noIndex = false,
}: SEOHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes('NextLoop IT')
      ? title
      : `${title} | NextLoop IT (Pvt) Ltd`;
    const canonicalUrl = `${BASE_URL}${path === '/' ? '/' : path}`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow, noarchive' : 'index, follow'
    );
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);

    if (image && image.trim()) {
      const absImage = resolveAbsoluteImageUrl(image.trim());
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
      canonical.href = canonicalUrl;
    } else if (canonical) {
      canonical.remove();
    }

    const existingJsonLd = document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-seo-jsonld="true"]'
    );
    if (jsonLd && !noIndex) {
      const script = existingJsonLd || document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingJsonLd) {
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }

    return () => {
      const dynamicLd = document.querySelector<HTMLScriptElement>(
        'script[type="application/ld+json"][data-seo-jsonld="true"]'
      );
      if (dynamicLd) dynamicLd.remove();
    };
  }, [title, description, path, type, image, jsonLd, noIndex]);

  return null;
}
