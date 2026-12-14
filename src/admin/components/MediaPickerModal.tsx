import { useEffect, useState } from 'react';
import { Check, Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import {
  listMedia,
  MEDIA_FOLDERS,
  uploadMediaFile,
  type MediaAssetRecord,
  type MediaFolder,
  type StorageMode,
} from '../api';
import { optimizeCloudinaryUrl } from '../../lib/cloudinaryUrl';

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = 'Select Media Asset',
  defaultFolder = 'general',
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAssetRecord) => void;
  title?: string;
  defaultFolder?: MediaFolder;
}) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>('cloudinary');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState('');
  const [filterFolder, setFilterFolder] = useState<string>(defaultFolder);
  const [uploadFolder, setUploadFolder] = useState<MediaFolder>(defaultFolder);
  const [error, setError] = useState('');

  useEffect(() => {
    setUploadFolder(defaultFolder);
    setFilterFolder(defaultFolder);
  }, [defaultFolder]);

  const load = async (search = q, folder = filterFolder) => {
    setLoading(true);
    setError('');
    try {
      const data = await listMedia({ q: search, folder, limit: 24 });
      setAssets(data.assets);
      setStorageMode(data.storageMode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void load('', filterFolder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, filterFolder]);

  if (!open) return null;

  const handleUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { asset } = await uploadMediaFile({
        file,
        folder: uploadFolder,
        altText: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      });
      onSelect(asset);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="surface-card rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-4 h-4 text-[#078CE5]" />
            <h2 className="font-editorial font-semibold text-lg text-[var(--text-primary)]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close media picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-elevated)]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void load(q, filterFolder);
                  }
                }}
                placeholder="Search media..."
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={filterFolder}
              onChange={(e) => setFilterFolder(e.target.value)}
              aria-label="Filter by folder"
              className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="all">All folders</option>
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  nextloopit/{f}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void load(q, filterFolder)}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs"
            >
              Filter
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as MediaFolder)}
              aria-label="Target upload folder"
              className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs"
            >
              {MEDIA_FOLDERS.map((f) => (
                <option key={f} value={f}>
                  Upload to nextloopit/{f}
                </option>
              ))}
            </select>
            <label
              className={`btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                storageMode === 'unconfigured' || uploading
                  ? 'opacity-50 cursor-not-allowed'
                  : 'cursor-pointer'
              }`}
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading || storageMode === 'unconfigured'}
                onChange={(e) => void handleUpload(e.target.files)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {storageMode === 'unconfigured' && (
            <div className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
              Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
              `CLOUDINARY_API_SECRET`) are not configured on the server yet.
            </div>
          )}

          {error && (
            <div className="rounded-xl p-3 bg-red-500/10 border border-red-500/25 text-xs text-red-400">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)]">
              Loading media assets...
            </div>
          ) : assets.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)]">
              No media assets found in this view. Switch folders or upload a JPEG, PNG, WebP, or
              AVIF image above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[#078CE5] overflow-hidden transition-colors"
                >
                  <div className="aspect-[16/10] bg-[var(--bg-elevated)] overflow-hidden relative">
                    <img
                      src={optimizeCloudinaryUrl(asset.url, 'thumbnail')}
                      alt={asset.altText || asset.originalName}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 bg-black/45 flex items-center justify-center text-white text-xs font-semibold gap-1">
                      <Check className="w-4 h-4" /> Use Image
                    </span>
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {asset.originalName}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                      {asset.folder} ·{' '}
                      {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ''}
                      {Math.max(1, Math.round(asset.sizeBytes / 1024))} KB
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
