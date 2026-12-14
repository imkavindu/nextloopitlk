import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Copy,
  Info,
  Loader2,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import {
  ApiError,
  deleteMedia,
  listMedia,
  MEDIA_FOLDERS,
  updateMedia,
  uploadMediaFile,
  type MediaAssetRecord,
  type MediaFolder,
  type MediaReferences,
  type StorageMode,
} from '../../admin/api';
import { optimizeCloudinaryUrl } from '../../lib/cloudinaryUrl';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminMediaPage = () => {
  const { hasPermission } = useAdminAuth();
  const canRead = hasPermission('media:read');
  const canUpload = hasPermission('media:upload');
  const canDelete = hasPermission('media:delete');

  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>('cloudinary');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>('general');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [altDraft, setAltDraft] = useState('');

  const [deleteDialog, setDeleteDialog] = useState<{
    asset: MediaAssetRecord;
    references: MediaReferences | null;
  } | null>(null);

  const loadData = async () => {
    if (!canRead) return;
    setLoading(true);
    setError('');
    try {
      const data = await listMedia({
        q: q || undefined,
        folder: folderFilter,
        page,
        limit: 24,
      });
      setAssets(data.assets);
      setTotal(data.total);
      setStorageMode(data.storageMode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media assets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canRead, page, q, folderFilter]);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    setMsg('');
    try {
      let uploadedCount = 0;
      for (const file of Array.from(files)) {
        await uploadMediaFile({
          file,
          folder: uploadFolder,
          altText: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        });
        uploadedCount += 1;
      }
      setMsg(
        `Uploaded ${uploadedCount} image${uploadedCount === 1 ? '' : 's'} to Cloudinary (nextloopit/${uploadFolder}).`
      );
      setPage(1);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveAlt = async (asset: MediaAssetRecord) => {
    setError('');
    setMsg('');
    try {
      await updateMedia(asset.id, { altText: altDraft.trim() });
      setEditingAltId(null);
      setMsg(`Updated alt text for "${asset.originalName}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update metadata.');
    }
  };

  const handleDelete = async (asset: MediaAssetRecord, force = false) => {
    setError('');
    setMsg('');
    try {
      await deleteMedia(asset.id, force);
      setDeleteDialog(null);
      setMsg(`Removed "${asset.originalName}" and invalidated CDN cache.`);
      await loadData();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const refs = (err.data?.references as MediaReferences | undefined) ?? {
          posts: [],
          projects: [],
        };
        setDeleteDialog({ asset, references: refs });
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to delete media asset.');
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setMsg(`Copied URL: ${url}`);
    } catch {
      setMsg(`Asset URL: ${url}`);
    }
  };

  if (!canRead) {
    return (
      <AdminLayout title="Media Library">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: `media:read` permission is required.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Media Library">
      <div className="space-y-6">
        {/* Top bar & storage mode indicator */}
        <div className="flex flex-wrap items-center justify-between gap-4">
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
                placeholder="Search filenames, public ID, or alt text..."
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm"
              />
            </div>

            <select
              value={folderFilter}
              onChange={(e) => {
                setFolderFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by Cloudinary folder"
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All folders</option>
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  nextloopit/{f}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
              <Cloud
                className={`w-3.5 h-3.5 ${
                  storageMode === 'cloudinary' ? 'text-[#00B69B]' : 'text-amber-400'
                }`}
              />
              <span>
                Provider:{' '}
                <strong className="font-mono text-[var(--text-primary)]">
                  {storageMode === 'cloudinary'
                    ? 'Cloudinary Ready'
                    : 'Cloudinary Configuration Required'}
                </strong>
              </span>
            </div>
          </div>

          {canUpload && (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value as MediaFolder)}
                aria-label="Target Cloudinary upload folder"
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono"
              >
                {MEDIA_FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    Folder: nextloopit/{f}
                  </option>
                ))}
              </select>

              <label
                className={`btn-primary px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                  storageMode === 'unconfigured' || uploading
                    ? 'opacity-50 cursor-not-allowed'
                    : 'cursor-pointer'
                }`}
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                <span>{uploading ? 'Uploading...' : 'Upload Images'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={uploading || storageMode === 'unconfigured'}
                  onChange={(e) => void handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {storageMode === 'unconfigured' && (
          <div className="rounded-xl p-4 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
            Cloudinary storage is not configured on the server yet. Set `CLOUDINARY_CLOUD_NAME`,
            `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_FOLDER=nextloopit` in
            your environment to enable authenticated server-side uploads.
          </div>
        )}

        <div className="rounded-xl p-3.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#078CE5] shrink-0 mt-0.5" />
          <span>
            Cloudinary delivery URLs are hosted on public CDN endpoints (`upload` delivery type).
            Do not upload confidential client material or unapproved project screenshots before
            publication approval.
          </span>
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

        {/* Assets Grid */}
        {loading ? (
          <div className="surface-card rounded-xl p-12 text-center text-sm text-[var(--text-muted)]">
            Loading media library...
          </div>
        ) : assets.length === 0 ? (
          <div className="surface-card rounded-xl p-12 text-center space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">No media assets yet</p>
            <p className="text-xs text-[var(--text-muted)]">
              Upload JPEG, PNG, WebP, or AVIF images (up to 3 MB) to Cloudinary folders for reuse
              across articles, logos, projects, and SEO cards.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {assets.map((asset) => {
              const isEditing = editingAltId === asset.id;
              return (
                <article
                  key={asset.id}
                  className="surface-card rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] overflow-hidden">
                      <img
                        src={optimizeCloudinaryUrl(asset.url, 'thumbnail')}
                        alt={asset.altText || asset.originalName}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[var(--text-primary)] truncate">
                          {asset.originalName}
                        </h3>
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] shrink-0">
                          {asset.format || asset.mimeType.replace('image/', '')}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-[var(--text-muted)] flex flex-wrap gap-x-2.5 gap-y-1">
                        <span className="px-1.5 py-0.5 rounded bg-[#078ce5]/10 text-[#078CE5]">
                          {asset.folder}
                        </span>
                        <span>{formatBytes(asset.sizeBytes)}</span>
                        {asset.width && asset.height && (
                          <span>
                            {asset.width}×{asset.height}px
                          </span>
                        )}
                        <span>{asset.referenceCount ?? 0} refs</span>
                      </div>

                      <div className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                        ID: {asset.publicId || asset.storageKey}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={altDraft}
                            onChange={(e) => setAltDraft(e.target.value)}
                            placeholder="Descriptive alt text..."
                            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleSaveAlt(asset)}
                              className="btn-primary px-2.5 py-1 rounded text-[11px] font-semibold"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingAltId(null)}
                              className="btn-secondary px-2.5 py-1 rounded text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--text-secondary)]">
                          <span className="text-[var(--text-muted)]">Alt: </span>
                          {asset.altText ? (
                            <span>{asset.altText}</span>
                          ) : (
                            <span className="italic text-[var(--text-muted)]">Not set</span>
                          )}
                          {canUpload && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAltId(asset.id);
                                setAltDraft(asset.altText || '');
                              }}
                              className="ml-2 text-[#078CE5] hover:underline text-[11px]"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(asset.url)}
                      className="text-xs px-2.5 py-1 rounded border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> Copy URL
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteDialog({
                            asset,
                            references: null,
                          })
                        }
                        className="text-xs px-2.5 py-1 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {total > 24 && (
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>
              Page {page} · {total} assets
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
                disabled={page * 24 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 rounded disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation & Reference Check Dialog */}
      {deleteDialog && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm media deletion"
        >
          <div className="surface-card rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-editorial font-semibold text-base text-[var(--text-primary)]">
                Delete Media Asset
              </h2>
              <button
                type="button"
                onClick={() => setDeleteDialog(null)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {deleteDialog.references ? (
              <div className="space-y-3 text-xs">
                <p className="text-amber-300 font-medium">
                  This asset is currently referenced and cannot be removed safely without clearing
                  references:
                </p>
                {deleteDialog.references.posts.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-semibold text-[var(--text-secondary)]">Blog Posts:</div>
                    <ul className="list-disc pl-4 text-[var(--text-muted)]">
                      {deleteDialog.references.posts.map((p) => (
                        <li key={p.id}>{p.title}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {deleteDialog.references.projects.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-semibold text-[var(--text-secondary)]">Projects:</div>
                    <ul className="list-disc pl-4 text-[var(--text-muted)]">
                      {deleteDialog.references.projects.map((p) => (
                        <li key={p.id}>{p.name}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteDialog(null)}
                    className="btn-secondary px-3.5 py-2 rounded-lg text-xs"
                  >
                    Keep Asset
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(deleteDialog.asset, true)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
                  >
                    Detach &amp; Delete Anyway
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Are you sure you want to delete{' '}
                  <strong className="text-[var(--text-primary)]">
                    {deleteDialog.asset.originalName}
                  </strong>{' '}
                  from Cloudinary? Active article or project references will be checked before
                  removal.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteDialog(null)}
                    className="btn-secondary px-3.5 py-2 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(deleteDialog.asset, false)}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
                  >
                    Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
