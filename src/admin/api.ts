export type StaffRole = 'super_admin' | 'blog_manager' | 'project_manager';

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole | string;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AdminOverviewMetrics {
  postsTotal: number;
  postsPublished: number;
  projectsTotal: number;
  projectsPublished: number;
  mediaTotal: number;
  inquiriesNew: number;
  inquiriesTotal: number;
  newsPending: number;
  staffTotal: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  postCount?: number;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
}

export type PostStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export interface BlogPostRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  contentJson?: unknown;
  featuredImageUrl: string | null;
  featuredImageAlt?: string | null;
  authorId: string | null;
  authorName?: string | null;
  categoryId: string | null;
  categoryName?: string | null;
  status: PostStatus;
  publishedAt: string | null;
  scheduledFor: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl?: string | null;
  focusKeyword?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl: string | null;
  noIndex?: boolean;
  sourceUrl: string | null;
  tags: BlogTag[];
  createdAt: string;
  updatedAt: string;
}

export interface PostRevisionRecord {
  id: string;
  title: string;
  status: string;
  changeNote: string | null;
  createdAt: string;
  editorName: string | null;
}

export type ProjectPubStatus = 'draft' | 'published' | 'archived';
export type ProjectDevStatus = 'live' | 'in_development' | 'upcoming' | 'completed';

export interface ProjectGalleryImage {
  id?: string;
  imageUrl: string;
  mediaAssetId?: string | null;
  caption?: string | null;
  altText: string;
  displayOrder?: number;
}

export interface ProjectRecord {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  category: string;
  shortDescription: string;
  fullDescription: string;
  technologies: string[];
  coverImageId: string | null;
  coverImageUrl: string | null;
  websiteUrl: string | null;
  developmentStatus: ProjectDevStatus | string;
  publicationStatus: ProjectPubStatus | string;
  featured: boolean;
  displayOrder: number;
  seoTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
  gallery: ProjectGalleryImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  email: string;
  company: string | null;
  service: string;
  message: string;
  status: 'new' | 'reviewed' | 'replied' | 'archived' | string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteSettingRecord {
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updatedAt: string;
}

export type StorageMode = 'cloudinary' | 'unconfigured';

export const MEDIA_FOLDERS = ['blog', 'projects', 'logos', 'seo', 'general'] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export interface MediaAssetRecord {
  id: string;
  provider?: string;
  cloudinaryAssetId?: string | null;
  publicId?: string;
  filename: string;
  originalName: string;
  storageKey: string;
  url: string;
  mimeType: string;
  format?: string | null;
  folder: MediaFolder | string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  referenceCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaReferences {
  posts: Array<{ id: string; title: string; slug: string }>;
  projects: Array<{ id: string; name: string; slug: string }>;
}

export type NewsReviewStatus = 'pending' | 'approved' | 'rejected' | 'duplicate' | 'converted';

export interface NewsSourceRecord {
  id: string;
  name: string;
  type: string;
  feedUrl: string;
  websiteUrl: string | null;
  licenseNotes: string;
  attributionRequired: boolean;
  isActive: boolean;
  lastFetchedAt: string | null;
  importCount?: number;
  createdAt: string;
}

export interface NewsImportRecord {
  id: string;
  sourceId: string | null;
  sourceName: string | null;
  attributionRequired: boolean | null;
  licenseNotes: string | null;
  sourceUrl: string;
  contentHash: string;
  title: string;
  summary: string;
  aiSummary: string | null;
  rawExcerpt: string | null;
  authorName: string | null;
  publishedAt: string | null;
  reviewStatus: NewsReviewStatus | string;
  convertedPostId: string | null;
  reviewerName: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly data?: Record<string, unknown>;
  constructor(status: number, message: string, data?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function apiJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown> & {
    error?: string;
    message?: string;
  };
  if (!res.ok) {
    throw new ApiError(res.status, data.error || data.message || `Request failed (${res.status})`, data);
  }
  return data as T;
}

// Auth & Staff
export async function signInStaff(email: string, password: string): Promise<void> {
  await apiJson('/api/auth/sign-in/email', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function signOutStaff(): Promise<void> {
  await apiJson('/api/auth/sign-out', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function fetchAdminMe(): Promise<{ user: StaffUser; permissions: string[] }> {
  return apiJson('/api/admin/me');
}

export async function changeOwnPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean }> {
  return apiJson('/api/admin/me/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function fetchAdminOverview(): Promise<{
  metrics: AdminOverviewMetrics;
  recentLogs: AuditLogEntry[];
}> {
  return apiJson('/api/admin/overview');
}

export async function fetchStaffUsers(params?: {
  search?: string;
  role?: string;
}): Promise<{ users: StaffUser[] }> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.role) qs.set('role', params.role);
  const query = qs.toString();
  return apiJson(`/api/admin/users${query ? `?${query}` : ''}`);
}

export async function createStaffUser(payload: {
  name: string;
  email: string;
  role: StaffRole;
  password: string;
  mustChangePassword?: boolean;
}): Promise<{ user: StaffUser }> {
  return apiJson('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStaffUser(
  id: string,
  payload: {
    name?: string;
    role?: StaffRole;
    isActive?: boolean;
    newPassword?: string;
    mustChangePassword?: boolean;
  }
): Promise<{ user: StaffUser }> {
  return apiJson(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAuditLogs(page = 1, limit = 25): Promise<{
  logs: AuditLogEntry[];
  page: number;
  limit: number;
  total: number;
}> {
  return apiJson(`/api/admin/audit-logs?page=${page}&limit=${limit}`);
}

// Blog Categories & Tags
export async function fetchCategories(): Promise<{ categories: BlogCategory[] }> {
  return apiJson('/api/admin/categories');
}

export async function createCategory(payload: {
  name: string;
  slug?: string;
  description?: string;
  displayOrder?: number;
}): Promise<{ category: BlogCategory }> {
  return apiJson('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateCategory(
  id: string,
  payload: Partial<{ name: string; slug: string; description: string; displayOrder: number }>
): Promise<{ category: BlogCategory }> {
  return apiJson(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  await apiJson(`/api/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// Blog Posts & Revisions
export async function fetchAdminPosts(params?: {
  q?: string;
  status?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
}): Promise<{ posts: BlogPostRecord[]; page: number; limit: number; total: number }> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.status && params.status !== 'all') qs.set('status', params.status);
  if (params?.categoryId) qs.set('categoryId', params.categoryId);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();
  return apiJson(`/api/admin/posts${query ? `?${query}` : ''}`);
}

export async function fetchAdminPostDetail(id: string): Promise<{
  post: BlogPostRecord;
  revisions: PostRevisionRecord[];
}> {
  return apiJson(`/api/admin/posts/${encodeURIComponent(id)}`);
}

export async function createAdminPost(payload: {
  title: string;
  slug?: string;
  excerpt: string;
  contentHtml: string;
  contentJson?: unknown;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  categoryId?: string | null;
  tags?: string[];
  status: PostStatus;
  scheduledFor?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  focusKeyword?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  noIndex?: boolean;
  sourceUrl?: string | null;
  changeNote?: string;
}): Promise<{ post: BlogPostRecord }> {
  return apiJson('/api/admin/posts', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminPost(
  id: string,
  payload: Record<string, unknown>
): Promise<{ post: BlogPostRecord }> {
  return apiJson(`/api/admin/posts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function restorePostRevision(
  postId: string,
  revisionId: string
): Promise<{ post: BlogPostRecord }> {
  return apiJson(
    `/api/admin/posts/${encodeURIComponent(postId)}/restore/${encodeURIComponent(revisionId)}`,
    { method: 'POST', body: JSON.stringify({}) }
  );
}

export async function deleteAdminPost(id: string): Promise<void> {
  await apiJson(`/api/admin/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// Projects
export async function fetchAdminProjects(params?: {
  q?: string;
  publicationStatus?: string;
}): Promise<{ projects: ProjectRecord[] }> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.publicationStatus && params.publicationStatus !== 'all') {
    qs.set('publicationStatus', params.publicationStatus);
  }
  const query = qs.toString();
  return apiJson(`/api/admin/projects${query ? `?${query}` : ''}`);
}

export async function createAdminProject(payload: Record<string, unknown>): Promise<{
  project: ProjectRecord;
}> {
  return apiJson('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminProject(
  id: string,
  payload: Record<string, unknown>
): Promise<{ project: ProjectRecord }> {
  return apiJson(`/api/admin/projects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function reorderAdminProjects(
  items: Array<{ id: string; displayOrder: number }>
): Promise<void> {
  await apiJson('/api/admin/projects/reorder', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
}

export async function deleteAdminProject(id: string): Promise<void> {
  await apiJson(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// Inquiries & Settings
export async function fetchAdminInquiries(params?: {
  q?: string;
  status?: string;
  page?: number;
  limit?: number;
}): Promise<{ inquiries: ContactInquiryRecord[]; page: number; limit: number; total: number }> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.status && params.status !== 'all') qs.set('status', params.status);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();
  return apiJson(`/api/admin/inquiries${query ? `?${query}` : ''}`);
}

export async function updateAdminInquiry(
  id: string,
  payload: { status?: string; notes?: string | null }
): Promise<{ inquiry: ContactInquiryRecord }> {
  return apiJson(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminInquiry(id: string): Promise<void> {
  await apiJson(`/api/admin/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function fetchWebsiteSettings(): Promise<{ settings: WebsiteSettingRecord[] }> {
  return apiJson('/api/admin/settings');
}

export async function saveWebsiteSetting(payload: {
  key: string;
  value: Record<string, unknown>;
  description?: string;
}): Promise<{ setting: WebsiteSettingRecord }> {
  return apiJson('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
}

// Media Library (Cloudinary multipart upload)
export async function listMedia(params?: {
  q?: string;
  folder?: string;
  page?: number;
  limit?: number;
}): Promise<{
  assets: MediaAssetRecord[];
  page: number;
  limit: number;
  total: number;
  storageMode: StorageMode;
}> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.folder && params.folder !== 'all') qs.set('folder', params.folder);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();
  return apiJson(`/api/admin/media${query ? `?${query}` : ''}`);
}

export async function uploadMediaFile(payload: {
  file: File;
  folder: MediaFolder;
  altText?: string;
}): Promise<{ asset: MediaAssetRecord; storageMode: StorageMode }> {
  const form = new FormData();
  form.append('file', payload.file);
  form.append('folder', payload.folder);
  if (payload.altText) form.append('altText', payload.altText);

  const res = await fetch('/api/admin/media/upload', {
    method: 'POST',
    credentials: 'include',
    body: form,
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown> & {
    error?: string;
    message?: string;
  };
  if (!res.ok) {
    throw new ApiError(res.status, data.error || data.message || `Upload failed (${res.status})`, data);
  }
  return data as { asset: MediaAssetRecord; storageMode: StorageMode };
}

export async function updateMedia(
  id: string,
  payload: { altText?: string; originalName?: string }
): Promise<{ asset: MediaAssetRecord }> {
  return apiJson(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteMedia(id: string, force = false): Promise<{ deleted: boolean }> {
  return apiJson(`/api/admin/media/${encodeURIComponent(id)}${force ? '?force=true' : ''}`, {
    method: 'DELETE',
  });
}

// Tech News Management Foundation
export async function fetchNewsSources(): Promise<{ sources: NewsSourceRecord[] }> {
  return apiJson('/api/admin/news/sources');
}

export async function createNewsSource(payload: {
  name: string;
  type?: string;
  feedUrl: string;
  websiteUrl?: string | null;
  licenseNotes?: string;
  attributionRequired?: boolean;
  isActive?: boolean;
}): Promise<{ source: NewsSourceRecord }> {
  return apiJson('/api/admin/news/sources', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateNewsSource(
  id: string,
  payload: Partial<{
    name: string;
    licenseNotes: string;
    attributionRequired: boolean;
    isActive: boolean;
  }>
): Promise<{ source: NewsSourceRecord }> {
  return apiJson(`/api/admin/news/sources/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteNewsSource(id: string): Promise<void> {
  await apiJson(`/api/admin/news/sources/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function fetchNewsFeedNow(
  sourceId: string
): Promise<{ scanned: number; importedCount: number; duplicateCount: number }> {
  return apiJson(`/api/admin/news/sources/${encodeURIComponent(sourceId)}/fetch`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function fetchNewsImports(params?: {
  status?: string;
  sourceId?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{ imports: NewsImportRecord[]; page: number; limit: number; total: number }> {
  const qs = new URLSearchParams();
  if (params?.status && params.status !== 'all') qs.set('status', params.status);
  if (params?.sourceId) qs.set('sourceId', params.sourceId);
  if (params?.q) qs.set('q', params.q);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();
  return apiJson(`/api/admin/news/imports${query ? `?${query}` : ''}`);
}

export async function queueManualNewsImport(payload: {
  sourceId?: string | null;
  sourceUrl: string;
  title: string;
  rawExcerpt?: string;
  summary?: string;
  aiSummary?: string | null;
}): Promise<{ import: NewsImportRecord }> {
  return apiJson('/api/admin/news/imports/manual', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function reviewNewsImport(
  id: string,
  payload: {
    reviewStatus?: 'pending' | 'approved' | 'rejected' | 'duplicate';
    summary?: string;
    aiSummary?: string | null;
  }
): Promise<{ import: NewsImportRecord }> {
  return apiJson(`/api/admin/news/imports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function convertNewsImportToDraft(id: string): Promise<{ post: BlogPostRecord }> {
  return apiJson(`/api/admin/news/imports/${encodeURIComponent(id)}/convert`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}
