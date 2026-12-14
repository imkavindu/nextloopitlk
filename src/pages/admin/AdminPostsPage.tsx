import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  History,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import { RichTextEditor } from '../../admin/components/RichTextEditor';
import { MediaPickerModal } from '../../admin/components/MediaPickerModal';
import {
  createAdminPost,
  createCategory,
  deleteAdminPost,
  deleteCategory,
  fetchAdminPostDetail,
  fetchAdminPosts,
  fetchCategories,
  restorePostRevision,
  updateAdminPost,
  updateCategory,
  type BlogCategory,
  type BlogPostRecord,
  type PostRevisionRecord,
  type PostStatus,
} from '../../admin/api';

function toSlug(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

const AUTOSAVE_PREFIX = 'nl-post-draft-';

export const AdminPostsPage = ({ initialTab = 'posts' }: { initialTab?: 'posts' | 'categories' }) => {
  const { hasPermission } = useAdminAuth();
  const [tab, setTab] = useState<'posts' | 'categories'>(initialTab);
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('<p></p>');
  const [contentJson, setContentJson] = useState<unknown>(null);
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [featuredImageAlt, setFeaturedImageAlt] = useState('');
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'featured' | 'og' | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<PostStatus>('draft');
  const [scheduledFor, setScheduledFor] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [ogTitle, setOgTitle] = useState('');
  const [ogDescription, setOgDescription] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [noIndex, setNoIndex] = useState(false);
  const [editingMetaInfo, setEditingMetaInfo] = useState<{
    authorName?: string | null;
    publishedAt?: string | null;
    updatedAt?: string | null;
  } | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [revisions, setRevisions] = useState<PostRevisionRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [autosaveTime, setAutosaveTime] = useState<string | null>(null);
  const [previewPost, setPreviewPost] = useState<{
    title: string;
    slug?: string;
    excerpt: string;
    contentHtml: string;
    featuredImageUrl?: string | null;
    status: string;
  } | null>(null);

  // Category modal/inline form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [editingCat, setEditingCat] = useState<BlogCategory | null>(null);

  const canRead = hasPermission('posts:read');
  const canWrite = hasPermission('posts:write');
  const canPublish = hasPermission('posts:publish');
  const canDelete = hasPermission('posts:delete');
  const canManageCats = hasPermission('categories:manage');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadData = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    setError('');
    try {
      const [postsRes, catsRes] = await Promise.all([
        fetchAdminPosts({ q, status: statusFilter, page, limit: 15 }),
        fetchCategories(),
      ]);
      setPosts(postsRes.posts);
      setTotal(postsRes.total);
      setCategories(catsRes.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load articles.');
    } finally {
      setLoading(false);
    }
  }, [canRead, q, statusFilter, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Local autosave every 4s while editing
  useEffect(() => {
    if (!editorOpen || !title.trim()) return;
    const key = `${AUTOSAVE_PREFIX}${editingId || 'new'}`;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ title, slug, excerpt, contentHtml, savedAt: new Date().toISOString() })
        );
        setAutosaveTime(new Date().toLocaleTimeString());
      } catch {
        // ignore storage quota errors
      }
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [editorOpen, editingId, title, slug, excerpt, contentHtml]);

  const resetEditor = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContentHtml('<p></p>');
    setContentJson(null);
    setFeaturedImageUrl('');
    setFeaturedImageAlt('');
    setCategoryId('');
    setTagsInput('');
    setStatus('draft');
    setScheduledFor('');
    setSeoTitle('');
    setMetaDescription('');
    setCanonicalUrl('');
    setFocusKeyword('');
    setOgTitle('');
    setOgDescription('');
    setOgImageUrl('');
    setNoIndex(false);
    setEditingMetaInfo(null);
    setSourceUrl('');
    setChangeNote('');
    setRevisions([]);
    setAutosaveTime(null);
  };

  const openNewEditor = () => {
    resetEditor();
    setEditorOpen(true);
  };

  const openEditEditor = async (postId: string) => {
    setError('');
    setMsg('');
    try {
      const { post, revisions: revList } = await fetchAdminPostDetail(postId);
      setEditingId(post.id);
      setTitle(post.title);
      setSlug(post.slug);
      setExcerpt(post.excerpt);
      setContentHtml(post.contentHtml || '<p></p>');
      setContentJson(post.contentJson ?? null);
      setFeaturedImageUrl(post.featuredImageUrl || '');
      setFeaturedImageAlt(post.featuredImageAlt || '');
      setCategoryId(post.categoryId || '');
      setTagsInput((post.tags || []).map((t) => t.name).join(', '));
      setStatus(post.status);
      setScheduledFor(post.scheduledFor ? post.scheduledFor.slice(0, 16) : '');
      setSeoTitle(post.seoTitle || '');
      setMetaDescription(post.metaDescription || '');
      setCanonicalUrl(post.canonicalUrl || '');
      setFocusKeyword(post.focusKeyword || '');
      setOgTitle(post.ogTitle || '');
      setOgDescription(post.ogDescription || '');
      setOgImageUrl(post.ogImageUrl || '');
      setNoIndex(Boolean(post.noIndex));
      setEditingMetaInfo({
        authorName: post.authorName,
        publishedAt: post.publishedAt,
        updatedAt: post.updatedAt,
      });
      setSourceUrl(post.sourceUrl || '');
      setChangeNote('');
      setRevisions(revList);
      setAutosaveTime(null);
      setEditorOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load article details.');
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMsg('');
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title,
        slug: slug || toSlug(title),
        excerpt,
        contentHtml,
        contentJson,
        featuredImageUrl: featuredImageUrl.trim() || null,
        featuredImageAlt: featuredImageAlt.trim() || null,
        categoryId: categoryId || null,
        tags,
        status,
        scheduledFor:
          status === 'scheduled' && scheduledFor ? new Date(scheduledFor).toISOString() : null,
        seoTitle: seoTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        canonicalUrl: canonicalUrl.trim() || null,
        focusKeyword: focusKeyword.trim() || null,
        ogTitle: ogTitle.trim() || null,
        ogDescription: ogDescription.trim() || null,
        ogImageUrl: ogImageUrl.trim() || null,
        noIndex,
        sourceUrl: sourceUrl.trim() || null,
        changeNote: changeNote.trim() || undefined,
      };

      if (editingId) {
        await updateAdminPost(editingId, payload);
        setMsg('Article updated and sanitized cleanly.');
      } else {
        await createAdminPost(payload);
        setMsg('Article created cleanly.');
      }

      try {
        localStorage.removeItem(`${AUTOSAVE_PREFIX}${editingId || 'new'}`);
      } catch {
        // ignore
      }

      setEditorOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (post: BlogPostRecord, nextStatus: PostStatus) => {
    setError('');
    setMsg('');
    try {
      await updateAdminPost(post.id, { status: nextStatus });
      setMsg(`Article "${post.title}" marked ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change status.');
    }
  };

  const handleDeletePost = async (post: BlogPostRecord) => {
    if (!window.confirm(`Permanently delete "${post.title}"? This action cannot be undone.`)) return;
    setError('');
    try {
      await deleteAdminPost(post.id);
      setMsg(`Deleted "${post.title}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  const handleRestoreRevision = async (rev: PostRevisionRecord) => {
    if (!editingId) return;
    if (!window.confirm(`Restore revision "${rev.title}" saved on ${new Date(rev.createdAt).toLocaleString()}?`)) {
      return;
    }
    try {
      const { post } = await restorePostRevision(editingId, rev.id);
      setTitle(post.title);
      setExcerpt(post.excerpt);
      setContentHtml(post.contentHtml || '<p></p>');
      setMsg('Revision restored and new snapshot recorded.');
      const refreshed = await fetchAdminPostDetail(editingId);
      setRevisions(refreshed.revisions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to restore revision.');
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingCat) {
        await updateCategory(editingCat.id, { name: catName, description: catDesc });
        setMsg(`Updated category "${catName}".`);
      } else {
        await createCategory({ name: catName, description: catDesc });
        setMsg(`Created category "${catName}".`);
      }
      setCatName('');
      setCatDesc('');
      setEditingCat(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    }
  };

  const handleDeleteCategory = async (cat: BlogCategory) => {
    if (!window.confirm(`Delete category "${cat.name}"? Posts in it will become uncategorized.`)) {
      return;
    }
    try {
      await deleteCategory(cat.id);
      setMsg(`Deleted category "${cat.name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  };

  if (!canRead) {
    return (
      <AdminLayout title="Blog CMS">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: `posts:read` permission is required.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={tab === 'categories' ? 'Categories & Tags' : 'Blog Posts'}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('posts');
                setEditorOpen(false);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'posts'
                  ? 'bg-[#078CE5] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
              }`}
            >
              Articles ({total})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('categories');
                setEditorOpen(false);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                tab === 'categories'
                  ? 'bg-[#078CE5] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
              }`}
            >
              Categories ({categories.length})
            </button>
          </div>

          {tab === 'posts' && canWrite && !editorOpen && (
            <button
              type="button"
              onClick={openNewEditor}
              className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> New Article
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl p-3.5 bg-red-500/10 border border-red-500/25 text-xs text-red-400">
            {error}
          </div>
        )}
        {msg && (
          <div className="rounded-xl p-3.5 bg-[var(--accent-teal-soft)] border border-[#00b69b]/30 text-xs text-[#00b69b] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        {tab === 'categories' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {canManageCats && (
              <form
                onSubmit={handleSaveCategory}
                className="lg:col-span-4 surface-card rounded-xl p-5 space-y-4 self-start"
              >
                <h2 className="font-editorial font-semibold text-base text-[var(--text-primary)]">
                  {editingCat ? `Edit "${editingCat.name}"` : 'New Category'}
                </h2>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category name"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short editorial description"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold">
                    {editingCat ? 'Update Category' : 'Add Category'}
                  </button>
                  {editingCat && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(null);
                        setCatName('');
                        setCatDesc('');
                      }}
                      className="btn-secondary px-3 py-2 rounded-lg text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}

            <div className={`${canManageCats ? 'lg:col-span-8' : 'lg:col-span-12'} surface-card rounded-xl overflow-hidden`}>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Slug</th>
                    <th className="py-3 px-4 font-medium">Posts</th>
                    {canManageCats && <th className="py-3 px-4 text-right font-medium">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                        No blog categories created yet.
                      </td>
                    </tr>
                  ) : (
                    categories.map((c) => (
                      <tr key={c.id} className="hover:bg-[var(--bg-hover)]/40">
                        <td className="py-3 px-4">
                          <div className="font-medium text-[var(--text-primary)]">{c.name}</div>
                          {c.description && (
                            <div className="text-xs text-[var(--text-muted)]">{c.description}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[var(--text-muted)]">
                          {c.slug}
                        </td>
                        <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                          {c.postCount ?? 0}
                        </td>
                        {canManageCats && (
                          <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCat(c);
                                setCatName(c.name);
                                setCatDesc(c.description);
                              }}
                              className="text-xs px-2.5 py-1 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteCategory(c)}
                              className="text-xs px-2.5 py-1 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : editorOpen ? (
          <form onSubmit={handleSavePost} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="font-editorial font-semibold text-xl text-[var(--text-primary)]">
                  {editingId ? 'Edit Article' : 'New Article'}
                </h2>
                {autosaveTime && (
                  <span className="text-xs text-[var(--text-muted)] font-mono">
                    Local draft saved at {autosaveTime}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewPost({
                        title,
                        slug: slug || toSlug(title),
                        excerpt,
                        contentHtml,
                        featuredImageUrl,
                        status,
                      })
                    }
                    className="btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="btn-secondary px-3.5 py-2 rounded-lg text-xs font-semibold"
                >
                  Back to List
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-5 surface-card rounded-xl p-5 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">Title *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (!editingId && !slug) {
                          // Leave automatic unless edited
                        }
                      }}
                      placeholder="Article headline"
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      URL Slug (optional)
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder={toSlug(title) || 'auto-generated-from-title'}
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Excerpt</label>
                  <textarea
                    rows={2}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Concise editorial summary..."
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Article Content (sanitized server-side)
                  </label>
                  <RichTextEditor
                    valueHtml={contentHtml}
                    onChange={({ html, json }) => {
                      setContentHtml(html);
                      setContentJson(json);
                    }}
                  />
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <div className="surface-card rounded-xl p-5 space-y-4">
                  <h3 className="font-editorial font-semibold text-sm text-[var(--text-primary)]">
                    Publication &amp; Taxonomy
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as PostStatus)}
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="draft">Draft</option>
                      {canPublish && <option value="published">Published</option>}
                      {canPublish && <option value="scheduled">Scheduled</option>}
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  {status === 'scheduled' && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--text-secondary)]">
                        Scheduled Publish Date &amp; Time *
                      </label>
                      <input
                        type="datetime-local"
                        required
                        value={scheduledFor}
                        onChange={(e) => setScheduledFor(e.target.value)}
                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">Category</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="React, Architecture, AI"
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-[var(--text-secondary)]">
                        Featured Image URL
                      </label>
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('featured')}
                        className="text-[11px] font-medium text-[#078CE5] hover:underline inline-flex items-center gap-1"
                      >
                        <ImageIcon className="w-3 h-3" /> Choose Media
                      </button>
                    </div>
                    <input
                      type="text"
                      value={featuredImageUrl}
                      onChange={(e) => setFeaturedImageUrl(e.target.value)}
                      placeholder="https://res.cloudinary.com/..."
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={featuredImageAlt}
                      onChange={(e) => setFeaturedImageAlt(e.target.value)}
                      placeholder="Featured image alt text (accessibility & SEO)"
                      aria-label="Featured image alt text"
                      className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {(() => {
                  const effectiveSlug = slug || toSlug(title) || 'article-slug';
                  const effectiveSeoTitle = (seoTitle || title || 'Untitled Article').trim();
                  const effectiveMetaDesc = (metaDescription || excerpt || '').trim();
                  const effectiveOgTitle = (ogTitle || effectiveSeoTitle).trim();
                  const effectiveOgDesc = (ogDescription || effectiveMetaDesc).trim();
                  const effectiveOgImg = (ogImageUrl || featuredImageUrl || '').trim();
                  const effectiveCanonical =
                    canonicalUrl.trim() || `https://www.nextloopit.com/insights/${effectiveSlug}`;
                  const plainBody = contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                  const wordCount = plainBody ? plainBody.split(' ').length : 0;
                  const kw = focusKeyword.trim().toLowerCase();
                  const hints: Array<{ ok: boolean; text: string }> = [
                    {
                      ok: effectiveSeoTitle.length >= 30 && effectiveSeoTitle.length <= 65,
                      text: `SEO title length (${effectiveSeoTitle.length} chars; target 30–65)`,
                    },
                    {
                      ok: effectiveMetaDesc.length >= 110 && effectiveMetaDesc.length <= 165,
                      text: `Meta description (${effectiveMetaDesc.length} chars; target 110–165)`,
                    },
                    {
                      ok: !featuredImageUrl || Boolean(featuredImageAlt.trim()),
                      text: featuredImageUrl
                        ? featuredImageAlt.trim()
                          ? 'Featured image alt text provided'
                          : 'Add descriptive featured image alt text'
                        : 'Optional featured image',
                    },
                    {
                      ok: wordCount >= 180,
                      text: `Article length (${wordCount} words)`,
                    },
                  ];
                  if (kw) {
                    const kwInTitle = effectiveSeoTitle.toLowerCase().includes(kw);
                    const kwInMeta = effectiveMetaDesc.toLowerCase().includes(kw);
                    const kwInSlug = effectiveSlug.toLowerCase().includes(toSlug(kw) || kw);
                    hints.push(
                      { ok: kwInTitle, text: 'Focus keyword appears in title/SEO title' },
                      { ok: kwInMeta, text: 'Focus keyword appears in meta description' },
                      { ok: kwInSlug, text: 'Focus keyword reflected in URL slug' }
                    );
                  }

                  return (
                    <div className="surface-card rounded-xl p-5 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-editorial font-semibold text-sm text-[var(--text-primary)]">
                          SEO &amp; Social Metadata
                        </h3>
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          {noIndex ? 'NOINDEX' : 'INDEXABLE'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[var(--text-secondary)]">SEO Title Override</span>
                          <span
                            className={`font-mono ${
                              effectiveSeoTitle.length > 65
                                ? 'text-amber-400'
                                : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {effectiveSeoTitle.length}/60
                          </span>
                        </div>
                        <input
                          type="text"
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder={title || 'Defaults to article title'}
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[var(--text-secondary)]">Meta Description</span>
                          <span
                            className={`font-mono ${
                              effectiveMetaDesc.length > 165
                                ? 'text-amber-400'
                                : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {effectiveMetaDesc.length}/160
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={metaDescription}
                          onChange={(e) => setMetaDescription(e.target.value)}
                          placeholder={excerpt || 'Defaults to excerpt'}
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                        />
                      </div>

                      <input
                        type="text"
                        value={canonicalUrl}
                        onChange={(e) => setCanonicalUrl(e.target.value)}
                        placeholder={`Canonical URL override (default: /insights/${effectiveSlug})`}
                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono"
                      />

                      <input
                        type="text"
                        value={focusKeyword}
                        onChange={(e) => setFocusKeyword(e.target.value)}
                        placeholder="Focus keyword (editorial check only — not emitted as meta keywords)"
                        className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                      />

                      <div className="pt-1 border-t border-[var(--border-subtle)] space-y-2">
                        <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                          Open Graph &amp; Social Overrides
                        </span>
                        <input
                          type="text"
                          value={ogTitle}
                          onChange={(e) => setOgTitle(e.target.value)}
                          placeholder="OG Title override (defaults to SEO title)"
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                        />
                        <textarea
                          rows={2}
                          value={ogDescription}
                          onChange={(e) => setOgDescription(e.target.value)}
                          placeholder="OG Description override (defaults to meta description)"
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                            Social Sharing OG Image
                          </span>
                          <button
                            type="button"
                            onClick={() => setMediaPickerTarget('og')}
                            className="text-[11px] font-medium text-[#078CE5] hover:underline inline-flex items-center gap-1"
                          >
                            <ImageIcon className="w-3 h-3" /> Choose Media
                          </button>
                        </div>
                        <input
                          type="text"
                          value={ogImageUrl}
                          onChange={(e) => setOgImageUrl(e.target.value)}
                          placeholder="https://res.cloudinary.com/... (defaults to featured image)"
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 pt-1 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={noIndex}
                          onChange={(e) => setNoIndex(e.target.checked)}
                          className="mt-0.5 rounded border-[var(--border-subtle)]"
                        />
                        <span className="text-[var(--text-secondary)] leading-snug">
                          Set <code className="font-mono text-[11px]">noindex</code> (excludes this
                          article from search engines and sitemap.xml)
                        </span>
                      </label>

                      {editingMetaInfo && (
                        <div className="rounded-lg p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] space-y-0.5 font-mono">
                          <div>Author: {editingMetaInfo.authorName || 'Current Staff'}</div>
                          {editingMetaInfo.publishedAt && (
                            <div>Published: {editingMetaInfo.publishedAt.slice(0, 10)}</div>
                          )}
                          {editingMetaInfo.updatedAt && (
                            <div>Modified: {editingMetaInfo.updatedAt.slice(0, 10)}</div>
                          )}
                        </div>
                      )}

                      {/* Live SERP Preview */}
                      <div className="rounded-lg p-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          Google SERP Preview
                        </span>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {effectiveCanonical}
                        </div>
                        <div className="text-sm font-medium text-[#60a5fa] leading-snug line-clamp-1">
                          {effectiveSeoTitle}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-2">
                          {effectiveMetaDesc || 'Add an excerpt or meta description to preview snippet.'}
                        </div>
                      </div>

                      {/* Social Sharing Card Preview */}
                      <div className="rounded-lg overflow-hidden bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                        {effectiveOgImg && (
                          <div className="aspect-[1200/630] max-h-28 bg-[var(--bg-elevated)] overflow-hidden border-b border-[var(--border-subtle)]">
                            <img
                              src={effectiveOgImg}
                              alt="Social card preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-2.5 space-y-0.5">
                          <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
                            Social Share Preview · www.nextloopit.com
                          </span>
                          <div className="text-xs font-semibold text-[var(--text-primary)] line-clamp-1">
                            {effectiveOgTitle}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] line-clamp-1">
                            {effectiveOgDesc}
                          </div>
                        </div>
                      </div>

                      {/* Non-blocking SEO Guidance */}
                      <ul className="space-y-1 pt-1">
                        {hints.map((h) => (
                          <li
                            key={h.text}
                            className={`text-[11px] flex items-center gap-1.5 ${
                              h.ok ? 'text-[#00b69b]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            <span>{h.ok ? '✓' : '○'}</span>
                            <span>{h.text}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                        <input
                          type="text"
                          value={sourceUrl}
                          onChange={(e) => setSourceUrl(e.target.value)}
                          placeholder="Optional source URL attribution"
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={changeNote}
                          onChange={(e) => setChangeNote(e.target.value)}
                          placeholder="Revision change note (optional)"
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                        />
                      </div>
                    </div>
                  );
                })()}

                {revisions.length > 0 && (
                  <div className="surface-card rounded-xl p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                      <History className="w-4 h-4 text-[#078CE5]" />
                      <span>Revision History</span>
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {revisions.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {rev.changeNote || rev.title}
                            </span>
                            {canWrite && (
                              <button
                                type="button"
                                onClick={() => void handleRestoreRevision(rev)}
                                className="text-[#078CE5] hover:underline inline-flex items-center gap-1 shrink-0"
                              >
                                <RotateCcw className="w-3 h-3" /> Restore
                              </button>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono">
                            {new Date(rev.createdAt).toLocaleString()} · {rev.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles..."
                  className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="surface-card rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                      <th className="py-3 px-4 font-medium">Article</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">
                          Loading articles...
                        </td>
                      </tr>
                    ) : posts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[var(--text-muted)]">
                          No articles match the current filters.
                        </td>
                      </tr>
                    ) : (
                      posts.map((post) => (
                        <tr key={post.id} className="hover:bg-[var(--bg-hover)]/40">
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-[var(--text-primary)]">{post.title}</div>
                            <div className="text-xs font-mono text-[var(--text-muted)]">
                              /insights/{post.slug}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                            {post.categoryName || 'Uncategorized'}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`text-xs font-mono px-2 py-0.5 rounded ${
                                post.status === 'published'
                                  ? 'bg-[#00b69b]/15 text-[#00b69b]'
                                  : post.status === 'scheduled'
                                    ? 'bg-[#078ce5]/15 text-[#078ce5]'
                                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                              }`}
                            >
                              {post.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewPost({
                                  title: post.title,
                                  slug: post.slug,
                                  excerpt: post.excerpt,
                                  contentHtml: post.contentHtml,
                                  featuredImageUrl: post.featuredImageUrl,
                                  status: post.status,
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview
                            </button>
                            {canWrite && (
                              <button
                                type="button"
                                onClick={() => void openEditEditor(post.id)}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                              >
                                <Pencil className="w-3.5 h-3.5" /> Edit
                              </button>
                            )}
                            {canPublish && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleQuickStatus(
                                    post,
                                    post.status === 'published' ? 'draft' : 'published'
                                  )
                                }
                                className="text-xs px-2.5 py-1.5 rounded border border-[#078ce5]/35 text-[#078CE5] hover:bg-[#078ce5]/10"
                              >
                                {post.status === 'published' ? 'Unpublish' : 'Publish'}
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeletePost(post)}
                                className="inline-flex items-center gap-1 text-xs px-2 py-1.5 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10"
                                aria-label={`Delete ${post.title}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {total > 15 && (
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>
                  Page {page} · {total} total articles
                </span>
                <div className="space-x-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="btn-secondary px-3 py-1.5 rounded disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page * 15 >= total}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn-secondary px-3 py-1.5 rounded disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Authenticated Article Preview Modal */}
      {previewPost && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Article preview"
        >
          <div className="surface-card rounded-2xl w-full max-w-3xl max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 gap-3">
              <span className="text-xs font-mono uppercase tracking-wider px-2.5 py-1 rounded bg-[var(--accent-soft)] text-[#078CE5]">
                Authenticated Preview · {previewPost.status}
              </span>
              <div className="flex items-center gap-2">
                {previewPost.slug && (
                  <a
                    href={`/insights/${previewPost.slug}?preview=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                  >
                    Open Live Preview <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewPost(null)}
                  className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {previewPost.featuredImageUrl && (
              <img
                src={previewPost.featuredImageUrl}
                alt={previewPost.title}
                className="w-full max-h-72 object-cover rounded-xl border border-[var(--border-subtle)]"
              />
            )}
            <h2 className="font-editorial font-semibold text-3xl text-[var(--text-primary)]">
              {previewPost.title || 'Untitled Draft'}
            </h2>
            {previewPost.excerpt && (
              <p className="text-base text-[var(--text-secondary)]">{previewPost.excerpt}</p>
            )}
            <div
              className="nl-prose border-t border-[var(--border-subtle)] pt-4"
              dangerouslySetInnerHTML={{ __html: previewPost.contentHtml }}
            />
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaPickerTarget)}
        onClose={() => setMediaPickerTarget(null)}
        title={mediaPickerTarget === 'og' ? 'Select OG Social Image' : 'Select Featured Image'}
        defaultFolder={mediaPickerTarget === 'og' ? 'seo' : 'blog'}
        onSelect={(asset) => {
          if (mediaPickerTarget === 'og') {
            setOgImageUrl(asset.url);
          } else {
            setFeaturedImageUrl(asset.url);
            if (!featuredImageAlt.trim() && asset.altText) {
              setFeaturedImageAlt(asset.altText);
            }
          }
        }}
      />
    </AdminLayout>
  );
};
