import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  Loader2,
  Newspaper,
  Plus,
  RefreshCw,
  Rss,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import {
  convertNewsImportToDraft,
  createNewsSource,
  deleteNewsSource,
  fetchNewsFeedNow,
  fetchNewsImports,
  fetchNewsSources,
  queueManualNewsImport,
  reviewNewsImport,
  updateNewsSource,
  type NewsImportRecord,
  type NewsSourceRecord,
} from '../../admin/api';

export const AdminNewsPage = () => {
  const { hasPermission } = useAdminAuth();
  const canRead = hasPermission('news:read');
  const canReview = hasPermission('news:review');
  const canManage = hasPermission('news:manage');
  const canWritePosts = hasPermission('posts:write');

  const [tab, setTab] = useState<'queue' | 'sources'>('queue');
  const [imports, setImports] = useState<NewsImportRecord[]>([]);
  const [sources, setSources] = useState<NewsSourceRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Inline summary edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [summaryDraft, setSummaryDraft] = useState('');
  const [aiSummaryDraft, setAiSummaryDraft] = useState('');

  // Queue manual item modal
  const [manualOpen, setManualOpen] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mUrl, setMUrl] = useState('');
  const [mSourceId, setMSourceId] = useState('');
  const [mExcerpt, setMExcerpt] = useState('');

  // Add RSS source form
  const [sName, setSName] = useState('');
  const [sFeedUrl, setSFeedUrl] = useState('');
  const [sWebUrl, setSWebUrl] = useState('');
  const [sLicense, setSLicense] = useState('Link attribution required; editorial summary only.');
  const [fetchingId, setFetchingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    setError('');
    try {
      const [impRes, srcRes] = await Promise.all([
        fetchNewsImports({ status: statusFilter, q: q.trim() || undefined, page, limit: 15 }),
        fetchNewsSources(),
      ]);
      setImports(impRes.imports);
      setTotal(impRes.total);
      setSources(srcRes.sources);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load tech news data.');
    } finally {
      setLoading(false);
    }
  }, [canRead, statusFilter, q, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReviewStatus = async (
    item: NewsImportRecord,
    nextStatus: 'pending' | 'approved' | 'rejected' | 'duplicate'
  ) => {
    setError('');
    setMsg('');
    try {
      await reviewNewsImport(item.id, { reviewStatus: nextStatus });
      setMsg(`Marked "${item.title}" as ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update review status.');
    }
  };

  const handleSaveNotes = async (item: NewsImportRecord) => {
    setError('');
    setMsg('');
    try {
      await reviewNewsImport(item.id, {
        summary: summaryDraft,
        aiSummary: aiSummaryDraft.trim() || null,
      });
      setEditingId(null);
      setMsg('Saved editorial summary notes.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save notes.');
    }
  };

  const handleConvertToDraft = async (item: NewsImportRecord) => {
    setError('');
    setMsg('');
    try {
      const { post } = await convertNewsImportToDraft(item.id);
      setMsg(`Converted "${item.title}" into Blog Draft "/insights/${post.slug}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert item into draft.');
    }
  };

  const handleQueueManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await queueManualNewsImport({
        sourceId: mSourceId || null,
        sourceUrl: mUrl.trim(),
        title: mTitle.trim(),
        rawExcerpt: mExcerpt.trim(),
        summary: mExcerpt.trim(),
      });
      setManualOpen(false);
      setMTitle('');
      setMUrl('');
      setMSourceId('');
      setMExcerpt('');
      setMsg('Queued source item into review pipeline (pending human review).');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to queue item.');
    }
  };

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      await createNewsSource({
        name: sName.trim(),
        type: 'rss',
        feedUrl: sFeedUrl.trim(),
        websiteUrl: sWebUrl.trim() || null,
        licenseNotes: sLicense.trim(),
        attributionRequired: true,
        isActive: true,
      });
      setSName('');
      setSFeedUrl('');
      setSWebUrl('');
      setMsg('Registered RSS feed source.');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create RSS source.');
    }
  };

  const handleFetchSource = async (source: NewsSourceRecord) => {
    setFetchingId(source.id);
    setError('');
    setMsg('');
    try {
      const res = await fetchNewsFeedNow(source.id);
      setMsg(
        `Scanned ${res.scanned} feed items from "${source.name}": ${res.importedCount} queued as pending, ${res.duplicateCount} duplicates skipped.`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Feed fetch failed.');
    } finally {
      setFetchingId(null);
    }
  };

  if (!canRead) {
    return (
      <AdminLayout title="Tech News Foundation">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: `news:read` permission is required.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Tech News Foundation">
      <div className="space-y-6">
        {/* Editorial Governance Policy Banner */}
        <div className="surface-card rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-[#078CE5]">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#078CE5] shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-[var(--text-primary)]">
                Human-Reviewed Editorial Pipeline Only
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                External paid news APIs are disabled. All RSS or manually queued items require source
                attribution, duplicate verification, and human approval before conversion to a blog
                draft — automated publishing is strictly prohibited.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab('queue')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                tab === 'queue' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              Review Queue ({total})
            </button>
            <button
              type="button"
              onClick={() => setTab('sources')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                tab === 'sources' ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              RSS Sources ({sources.length})
            </button>
          </div>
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

        {tab === 'queue' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                    placeholder="Search queue..."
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
                  <option value="all">All Review States</option>
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved</option>
                  <option value="converted">Converted to Draft</option>
                  <option value="duplicate">Duplicate</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              {canReview && (
                <button
                  type="button"
                  onClick={() => setManualOpen(true)}
                  className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Queue Source Item
                </button>
              )}
            </div>

            {loading ? (
              <div className="surface-card rounded-xl p-10 text-center text-sm text-[var(--text-muted)]">
                Loading review queue...
              </div>
            ) : imports.length === 0 ? (
              <div className="surface-card rounded-xl p-10 text-center space-y-2">
                <Newspaper className="w-7 h-7 text-[var(--text-muted)] mx-auto" />
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Review queue is empty
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Register an official HTTPS RSS feed or queue a verified technical source item for
                  editorial review.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {imports.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <article key={item.id} className="surface-card rounded-xl p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            <span
                              className={`px-2 py-0.5 rounded uppercase ${
                                item.reviewStatus === 'approved'
                                  ? 'bg-[#00b69b]/15 text-[#00b69b]'
                                  : item.reviewStatus === 'converted'
                                    ? 'bg-[#078ce5]/15 text-[#078CE5]'
                                    : item.reviewStatus === 'rejected' ||
                                        item.reviewStatus === 'duplicate'
                                      ? 'bg-red-500/15 text-red-400'
                                      : 'bg-amber-500/15 text-amber-300'
                              }`}
                            >
                              {item.reviewStatus}
                            </span>
                            {item.sourceName && (
                              <span className="text-[var(--text-secondary)]">
                                Source: {item.sourceName}
                              </span>
                            )}
                            {item.attributionRequired !== false && (
                              <span className="text-[var(--text-muted)]">
                                · Attribution Required
                              </span>
                            )}
                          </div>
                          <h3 className="font-editorial font-semibold text-lg text-[var(--text-primary)]">
                            {item.title}
                          </h3>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="text-xs text-[#078CE5] hover:underline inline-flex items-center gap-1 break-all"
                          >
                            {item.sourceUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>

                        {canReview && (
                          <div className="flex flex-wrap items-center gap-2">
                            {item.reviewStatus !== 'converted' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleReviewStatus(item, 'approved')}
                                  className="text-xs px-2.5 py-1.5 rounded border border-[#00b69b]/35 text-[#00b69b] hover:bg-[#00b69b]/10"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleReviewStatus(item, 'duplicate')}
                                  className="text-xs px-2.5 py-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                                >
                                  Duplicate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleReviewStatus(item, 'rejected')}
                                  className="text-xs px-2.5 py-1.5 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {canWritePosts && !item.convertedPostId && (
                              <button
                                type="button"
                                onClick={() => void handleConvertToDraft(item)}
                                className="btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                              >
                                <FilePlus2 className="w-3.5 h-3.5" /> Convert to Draft
                              </button>
                            )}
                            {item.convertedPostId && (
                              <Link
                                to="/admin/posts"
                                className="btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold"
                              >
                                View Draft in Blog Posts
                              </Link>
                            )}
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-[var(--text-secondary)]">
                              Editorial Summary
                            </label>
                            <textarea
                              rows={2}
                              value={summaryDraft}
                              onChange={(e) => setSummaryDraft(e.target.value)}
                              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-[var(--text-secondary)]">
                              AI-Assisted Summary Draft Notes (Optional)
                            </label>
                            <textarea
                              rows={2}
                              value={aiSummaryDraft}
                              onChange={(e) => setAiSummaryDraft(e.target.value)}
                              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void handleSaveNotes(item)}
                              className="btn-primary px-3 py-1.5 rounded text-xs font-semibold"
                            >
                              Save Notes
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="btn-secondary px-3 py-1.5 rounded text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-wrap items-start justify-between gap-3 text-xs">
                          <div className="space-y-1 text-[var(--text-secondary)] max-w-3xl">
                            <p>{item.aiSummary || item.summary || item.rawExcerpt || 'No summary provided.'}</p>
                            {item.licenseNotes && (
                              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                                Licensing: {item.licenseNotes}
                              </p>
                            )}
                          </div>
                          {canReview && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(item.id);
                                setSummaryDraft(item.summary || item.rawExcerpt || '');
                                setAiSummaryDraft(item.aiSummary || '');
                              }}
                              className="text-[#078CE5] hover:underline shrink-0"
                            >
                              Edit Summary Notes
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {canManage && (
              <form
                onSubmit={handleCreateSource}
                className="lg:col-span-4 surface-card rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center gap-2 font-editorial font-semibold text-base text-[var(--text-primary)]">
                  <Rss className="w-4 h-4 text-[#078CE5]" />
                  <span>Add Verified RSS Source</span>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Publication Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder="e.g. Cloudflare Blog"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    HTTPS RSS / Atom Feed URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={sFeedUrl}
                    onChange={(e) => setSFeedUrl(e.target.value)}
                    placeholder="https://blog.example.com/rss/"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Website URL (optional)
                  </label>
                  <input
                    type="url"
                    value={sWebUrl}
                    onChange={(e) => setSWebUrl(e.target.value)}
                    placeholder="https://blog.example.com"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Licensing &amp; Attribution Notes
                  </label>
                  <textarea
                    rows={2}
                    value={sLicense}
                    onChange={(e) => setSLicense(e.target.value)}
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary w-full py-2 rounded-lg text-xs font-semibold"
                >
                  Register RSS Source
                </button>
              </form>
            )}

            <div className={canManage ? 'lg:col-span-8 space-y-4' : 'lg:col-span-12 space-y-4'}>
              {sources.length === 0 ? (
                <div className="surface-card rounded-xl p-8 text-center text-xs text-[var(--text-muted)]">
                  No RSS sources registered yet.
                </div>
              ) : (
                sources.map((src) => (
                  <div
                    key={src.id}
                    className="surface-card rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--text-primary)]">
                          {src.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                            src.isActive
                              ? 'bg-[#00b69b]/15 text-[#00b69b]'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                          }`}
                        >
                          {src.isActive ? 'Active' : 'Paused'}
                        </span>
                        <span className="text-[11px] font-mono text-[var(--text-muted)]">
                          {src.importCount ?? 0} imports
                        </span>
                      </div>
                      <div className="text-xs font-mono text-[var(--text-muted)] break-all">
                        {src.feedUrl}
                      </div>
                      {src.licenseNotes && (
                        <div className="text-xs text-[var(--text-secondary)]">{src.licenseNotes}</div>
                      )}
                      {src.lastFetchedAt && (
                        <div className="text-[11px] font-mono text-[var(--text-muted)]">
                          Last fetched: {new Date(src.lastFetchedAt).toLocaleString()}
                        </div>
                      )}
                    </div>

                    {canManage && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={!src.isActive || fetchingId === src.id}
                          onClick={() => void handleFetchSource(src)}
                          className="btn-secondary px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
                        >
                          {fetchingId === src.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          Fetch Feed
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateNewsSource(src.id, { isActive: !src.isActive }).then(() =>
                              loadData()
                            )
                          }
                          className="btn-secondary px-3 py-1.5 rounded-lg text-xs"
                        >
                          {src.isActive ? 'Pause' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteNewsSource(src.id).then(() => loadData())}
                          className="p-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10"
                          aria-label={`Delete ${src.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Queue Manual Verified Source Item Modal */}
      {manualOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Queue news source item"
        >
          <form
            onSubmit={handleQueueManual}
            className="surface-card rounded-2xl w-full max-w-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-editorial font-semibold text-base text-[var(--text-primary)]">
                Queue Source Item for Review
              </h2>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Headline *</label>
              <input
                type="text"
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Original Source URL *
              </label>
              <input
                type="url"
                required
                value={mUrl}
                onChange={(e) => setMUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
            {sources.length > 0 && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Linked Source (optional)
                </label>
                <select
                  value={mSourceId}
                  onChange={(e) => setMSourceId(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {sources.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Summary / Brief Notes
              </label>
              <textarea
                rows={3}
                value={mExcerpt}
                onChange={(e) => setMExcerpt(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="btn-secondary px-4 py-2 rounded-lg text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold">
                Add to Review Queue
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
