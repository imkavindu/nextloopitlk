import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import { MediaPickerModal } from '../../admin/components/MediaPickerModal';
import {
  createAdminProject,
  deleteAdminProject,
  fetchAdminProjects,
  reorderAdminProjects,
  updateAdminProject,
  type ProjectDevStatus,
  type ProjectGalleryImage,
  type ProjectPubStatus,
  type ProjectRecord,
} from '../../admin/api';

export const AdminProjectsPage = () => {
  const { hasPermission } = useAdminAuth();
  const [items, setItems] = useState<ProjectRecord[]>([]);
  const [q, setQ] = useState('');
  const [pubFilter, setPubFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Form state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [category, setCategory] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [techInput, setTechInput] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [developmentStatus, setDevelopmentStatus] = useState<ProjectDevStatus>('live');
  const [publicationStatus, setPublicationStatus] = useState<ProjectPubStatus>('draft');
  const [featured, setFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(0);
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [gallery, setGallery] = useState<ProjectGalleryImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [previewProject, setPreviewProject] = useState<ProjectRecord | null>(null);
  const [mediaTarget, setMediaTarget] = useState<
    | { type: 'logo' }
    | { type: 'cover' }
    | { type: 'og' }
    | { type: 'gallery'; index: number }
    | { type: 'galleryAdd' }
    | null
  >(null);

  const canRead = hasPermission('projects:read');
  const canWrite = hasPermission('projects:write');
  const canPublish = hasPermission('projects:publish');
  const canDelete = hasPermission('projects:delete');

  const loadProjects = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminProjects({ q, publicationStatus: pubFilter });
      setItems(res.projects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [canRead, q, pubFilter]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const openNew = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setLogoUrl('');
    setCategory('');
    setShortDescription('');
    setFullDescription('');
    setTechInput('');
    setCoverImageUrl('');
    setWebsiteUrl('');
    setDevelopmentStatus('live');
    setPublicationStatus('draft');
    setFeatured(false);
    setDisplayOrder(items.length + 1);
    setSeoTitle('');
    setMetaDescription('');
    setOgImageUrl('');
    setGallery([]);
    setEditorOpen(true);
  };

  const openEdit = (p: ProjectRecord) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setLogoUrl(p.logoUrl || '');
    setCategory(p.category);
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription || '');
    setTechInput((p.technologies || []).join(', '));
    setCoverImageUrl(p.coverImageUrl || '');
    setWebsiteUrl(p.websiteUrl || '');
    setDevelopmentStatus((p.developmentStatus as ProjectDevStatus) || 'live');
    setPublicationStatus((p.publicationStatus as ProjectPubStatus) || 'draft');
    setFeatured(p.featured);
    setDisplayOrder(p.displayOrder);
    setSeoTitle(p.seoTitle || '');
    setMetaDescription(p.metaDescription || '');
    setOgImageUrl(p.ogImageUrl || '');
    setGallery(p.gallery || []);
    setEditorOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMsg('');
    try {
      const payload = {
        name,
        slug: slug.trim() || undefined,
        logoUrl: logoUrl.trim() || null,
        category,
        shortDescription,
        fullDescription,
        technologies: techInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        coverImageUrl: coverImageUrl.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        developmentStatus,
        publicationStatus,
        featured,
        displayOrder: Number(displayOrder) || 0,
        seoTitle: seoTitle.trim() || null,
        metaDescription: metaDescription.trim() || null,
        ogImageUrl: ogImageUrl.trim() || null,
        gallery: gallery
          .filter((g) => g.imageUrl.trim().length > 0)
          .map((g) => ({
            imageUrl: g.imageUrl.trim(),
            caption: g.caption || null,
            altText: g.altText || '',
          })),
      };

      if (editingId) {
        await updateAdminProject(editingId, payload);
        setMsg(`Updated project "${name}".`);
      } else {
        await createAdminProject(payload);
        setMsg(`Created project "${name}".`);
      }
      setEditorOpen(false);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePub = async (p: ProjectRecord) => {
    const next = p.publicationStatus === 'published' ? 'draft' : 'published';
    setError('');
    setMsg('');
    try {
      await updateAdminProject(p.id, { publicationStatus: next });
      setMsg(`Project "${p.name}" marked ${next}.`);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change publication status.');
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updates = reordered.map((item, i) => ({ id: item.id, displayOrder: i + 1 }));
    setItems(reordered.map((item, i) => ({ ...item, displayOrder: i + 1 })));
    try {
      await reorderAdminProjects(updates);
      setMsg('Project display order updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder projects.');
      await loadProjects();
    }
  };

  const handleDelete = async (p: ProjectRecord) => {
    if (!window.confirm(`Permanently delete project "${p.name}"?`)) return;
    try {
      await deleteAdminProject(p.id);
      setMsg(`Deleted project "${p.name}".`);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  if (!canRead) {
    return (
      <AdminLayout title="Projects">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: `projects:read` permission is required.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Projects Portfolio">
      <div className="space-y-6">
        {!editorOpen && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search projects..."
                  className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={pubFilter}
                onChange={(e) => setPubFilter(e.target.value)}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              >
                <option value="all">All Publication States</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="published">Published (Public)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {canWrite && (
              <button
                type="button"
                onClick={openNew}
                className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> New Project
              </button>
            )}
          </div>
        )}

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

        {editorOpen ? (
          <form onSubmit={handleSave} className="surface-card rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <h2 className="font-editorial font-semibold text-xl text-[var(--text-primary)]">
                {editingId ? `Edit Project: ${name}` : 'Create Project'}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Category *</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Enterprise SaaS"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Logo URL (optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaTarget({ type: 'logo' })}
                    className="text-[11px] font-medium text-[#078CE5] hover:underline inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3 h-3" /> Choose Media
                  </button>
                </div>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Cover Image URL (optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaTarget({ type: 'cover' })}
                    className="text-[11px] font-medium text-[#078CE5] hover:underline inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3 h-3" /> Choose Media
                  </button>
                </div>
                <input
                  type="text"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Website URL (optional)
                </label>
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Development Status
                </label>
                <select
                  value={developmentStatus}
                  onChange={(e) => setDevelopmentStatus(e.target.value as ProjectDevStatus)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="live">Live</option>
                  <option value="completed">Completed</option>
                  <option value="in_development">In Development</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Publication Status
                </label>
                <select
                  value={publicationStatus}
                  onChange={(e) => setPublicationStatus(e.target.value as ProjectPubStatus)}
                  disabled={!canPublish && publicationStatus === 'published'}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="draft">Draft (Hidden)</option>
                  {canPublish && <option value="published">Published</option>}
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="flex items-center gap-6 pt-5">
                <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  Featured on Homepage
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--text-muted)]">Order:</span>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-20 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-2 py-1 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Full Technical Description
                </label>
                <textarea
                  rows={4}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="TypeScript, React, PostgreSQL"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Screenshot Gallery */}
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Screenshot Gallery (optional)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaTarget({ type: 'galleryAdd' })}
                    className="btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Add from Media Library
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGallery((prev) => [...prev, { imageUrl: '', altText: '', caption: '' }])
                    }
                    className="btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add URL Row
                  </button>
                </div>
              </div>
              {gallery.map((g, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={g.imageUrl}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, imageUrl: e.target.value } : x))
                      )
                    }
                    placeholder="Image URL (https://... or /images/...)"
                    className="sm:col-span-5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={g.altText}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, altText: e.target.value } : x))
                      )
                    }
                    placeholder="Alt text"
                    className="sm:col-span-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={g.caption || ''}
                    onChange={(e) =>
                      setGallery((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x))
                      )
                    }
                    placeholder="Caption"
                    className="sm:col-span-3 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 p-1.5 text-red-400 hover:bg-red-500/10 rounded justify-self-end"
                    aria-label="Remove screenshot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* SEO Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-4">
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="SEO Title override"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="SEO Meta Description"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
              />
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--text-muted)]">OG Image URL</span>
                  <button
                    type="button"
                    onClick={() => setMediaTarget({ type: 'og' })}
                    className="text-[11px] font-medium text-[#078CE5] hover:underline inline-flex items-center gap-1"
                  >
                    <ImageIcon className="w-3 h-3" /> Choose Media
                  </button>
                </div>
                <input
                  type="text"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                  placeholder="OG Image URL"
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                />
              </div>
            </div>
          </form>
        ) : (
          <div className="surface-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                    <th className="py-3 px-4 font-medium">Order</th>
                    <th className="py-3 px-4 font-medium">Project</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">
                        Loading projects...
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[var(--text-muted)]">
                        No projects found.
                      </td>
                    </tr>
                  ) : (
                    items.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-[var(--bg-hover)]/40">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {canWrite && (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => void handleMove(idx, -1)}
                                className="p-1 rounded border border-[var(--border-subtle)] disabled:opacity-30"
                                aria-label="Move up"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === items.length - 1}
                                onClick={() => void handleMove(idx, 1)}
                                className="p-1 rounded border border-[var(--border-subtle)] disabled:opacity-30"
                                aria-label="Move down"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[var(--text-primary)]">{p.name}</div>
                          <div className="text-xs font-mono text-[var(--text-muted)]">
                            /{p.slug} {p.featured ? '· Featured' : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                          {p.category}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-mono px-2 py-0.5 rounded ${
                              p.publicationStatus === 'published'
                                ? 'bg-[#00b69b]/15 text-[#00b69b]'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                            }`}
                          >
                            {p.publicationStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setPreviewProject(p)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                          >
                            <Eye className="w-3.5 h-3.5" /> Preview
                          </button>
                          {canWrite && (
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                          )}
                          {canPublish && (
                            <button
                              type="button"
                              onClick={() => void handleTogglePub(p)}
                              className="text-xs px-2.5 py-1.5 rounded border border-[#078ce5]/35 text-[#078CE5] hover:bg-[#078ce5]/10"
                            >
                              {p.publicationStatus === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(p)}
                              className="inline-flex items-center gap-1 text-xs px-2 py-1.5 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10"
                              aria-label={`Delete ${p.name}`}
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
        )}
      </div>

      {/* Authenticated Project Preview Modal */}
      {previewProject && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Project preview"
        >
          <div className="surface-card rounded-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 gap-3">
              <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[#078CE5]">
                Preview · {previewProject.publicationStatus}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`/products/${previewProject.slug}?preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                >
                  Open Live Preview <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewProject(null)}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h2 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
              {previewProject.name}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {previewProject.fullDescription || previewProject.shortDescription}
            </p>
            {previewProject.coverImageUrl && (
              <img
                src={previewProject.coverImageUrl}
                alt={previewProject.name}
                className="w-full rounded-xl border border-[var(--border-subtle)]"
              />
            )}
            {previewProject.technologies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {previewProject.technologies.map((t) => (
                  <span
                    key={t}
                    className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        title={
          mediaTarget?.type === 'logo'
            ? 'Select Project Logo'
            : mediaTarget?.type === 'og'
              ? 'Select Project OG Image'
              : mediaTarget?.type === 'cover'
                ? 'Select Project Cover Image'
                : 'Add Project Screenshot'
        }
        defaultFolder={
          mediaTarget?.type === 'logo'
            ? 'logos'
            : mediaTarget?.type === 'og'
              ? 'seo'
              : 'projects'
        }
        onSelect={(asset) => {
          if (!mediaTarget) return;
          if (mediaTarget.type === 'logo') {
            setLogoUrl(asset.url);
          } else if (mediaTarget.type === 'og') {
            setOgImageUrl(asset.url);
          } else if (mediaTarget.type === 'cover') {
            setCoverImageUrl(asset.url);
          } else if (mediaTarget.type === 'galleryAdd') {
            setGallery((prev) => [
              ...prev,
              {
                imageUrl: asset.url,
                mediaAssetId: asset.id,
                altText: asset.altText || asset.originalName,
                caption: '',
              },
            ]);
          } else if (mediaTarget.type === 'gallery') {
            setGallery((prev) =>
              prev.map((x, idx) =>
                idx === mediaTarget.index
                  ? {
                      ...x,
                      imageUrl: asset.url,
                      mediaAssetId: asset.id,
                      altText: x.altText || asset.altText || asset.originalName,
                    }
                  : x
              )
            );
          }
        }}
      />
    </AdminLayout>
  );
};
