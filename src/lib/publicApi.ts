export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PublicTag {
  id: string;
  name: string;
  slug: string;
}

export interface PublicPostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImageUrl: string | null;
  featuredImageAlt?: string | null;
  ogImageUrl?: string | null;
  categoryName: string;
  categorySlug: string;
  authorName: string;
  publishedAt: string;
  readingTimeMinutes: number;
  sourceUrl?: string | null;
  tags: PublicTag[];
}

export interface PublicPostDetail extends PublicPostSummary {
  contentHtml: string;
  status: string;
  updatedAt: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  noIndex?: boolean;
}

export interface PublicProjectGalleryItem {
  id: string;
  imageUrl: string;
  altText: string;
  caption?: string | null;
  displayOrder: number;
}

export interface PublicProject {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  category: string;
  shortDescription: string;
  fullDescription: string;
  technologies: string[];
  coverImageUrl: string | null;
  websiteUrl: string | null;
  developmentStatus: string;
  featured: boolean;
  displayOrder?: number;
  seoTitle?: string | null;
  metaDescription?: string | null;
  ogImageUrl?: string | null;
  gallery: PublicProjectGalleryItem[];
}

function shouldIncludeCredentials(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const p = params.get('preview');
  return p === '1' || p === 'true';
}

export async function fetchPublicPosts(params?: {
  category?: string;
  tag?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{
  posts: PublicPostSummary[];
  categories: PublicCategory[];
  page: number;
  limit: number;
  total: number;
}> {
  const qs = new URLSearchParams();
  if (params?.category && params.category !== 'All Topics') qs.set('category', params.category);
  if (params?.tag) qs.set('tag', params.tag);
  if (params?.q) qs.set('q', params.q);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));

  const res = await fetch(`/api/public/posts${qs.toString() ? `?${qs.toString()}` : ''}`);
  if (!res.ok) {
    return { posts: [], categories: [], page: 1, limit: 12, total: 0 };
  }
  return res.json();
}

export async function fetchPublicPostBySlug(
  slug: string,
  preview = false
): Promise<{
  post: PublicPostDetail;
  related: PublicPostSummary[];
  isPreview: boolean;
} | null> {
  const usePreview = preview || shouldIncludeCredentials();
  const res = await fetch(
    `/api/public/posts/${encodeURIComponent(slug)}${usePreview ? '?preview=1' : ''}`,
    usePreview ? { credentials: 'include' } : undefined
  );
  if (!res.ok) return null;
  return res.json();
}

export async function fetchPublicProjects(featuredOnly = false): Promise<PublicProject[]> {
  const res = await fetch(`/api/public/projects${featuredOnly ? '?featured=true' : ''}`);
  if (!res.ok) return [];
  const data = (await res.json()) as { projects?: PublicProject[] };
  return data.projects || [];
}

export async function fetchPublicProjectBySlug(
  slug: string,
  preview = false
): Promise<{ project: PublicProject; isPreview: boolean } | null> {
  const usePreview = preview || shouldIncludeCredentials();
  const res = await fetch(
    `/api/public/projects/${encodeURIComponent(slug)}${usePreview ? '?preview=1' : ''}`,
    usePreview ? { credentials: 'include' } : undefined
  );
  if (!res.ok) return null;
  return res.json();
}
