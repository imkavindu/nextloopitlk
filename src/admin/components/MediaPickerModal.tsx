import { useEffect, useState } from 'react';
import { Check, Image as ImageIcon, Loader2, Search, Upload, X } from 'lucide-react';
import { listMedia, uploadMedia, type MediaAssetRecord } from '../api';

export async function prepareImageForUpload(
  file: File,
  optimize: boolean
): Promise<{
  originalName: string;
  mimeType: string;
  dataBase64: string;
  width: number | null;
  height: number | null;
}> {
  const readAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(blob);
    });

  if (!optimize || file.type === 'image/avif') {
    const dataBase64 = await readAsDataUrl(file);
    return {
      originalName: file.name,
      mimeType: file.type,
      dataBase64,
      width: null,
      height: null,
    };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      try {
        URL.revokeObjectURL(objectUrl);
        const maxWidth = 2000;
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
        const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

        // Only re-encode when downscaling or large PNG/JPEG
        if (scale === 1 && file.size <= 350 * 1024) {
          const rawUrl = await readAsDataUrl(file);
          resolve({
            originalName: file.name,
            mimeType: file.type,
            dataBase64: rawUrl,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const rawUrl = await readAsDataUrl(file);
          resolve({
            originalName: file.name,
            mimeType: file.type,
            dataBase64: rawUrl,
            width: img.naturalWidth,
            height: img.naturalHeight,
          });
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/webp', 0.86);
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
        resolve({
          originalName: `${baseName}.webp`,
          mimeType: 'image/webp',
          dataBase64: dataUrl,
          width: targetW,
          height: targetH,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = async () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const rawUrl = await readAsDataUrl(file);
        resolve({
          originalName: file.name,
          mimeType: file.type,
          dataBase64: rawUrl,
          width: null,
          height: null,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.src = objectUrl;
  });
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  title = 'Select Media Asset',
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAssetRecord) => void;
  title?: string;
}) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [optimize, setOptimize] = useState(true);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = async (search = q) => {
    setLoading(true);
    setError('');
    try {
      const data = await listMedia({ q: search, limit: 24 });
      setAssets(data.assets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      void load('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const handleUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const prepared = await prepareImageForUpload(file, optimize);
      const { asset } = await uploadMedia({
        ...prepared,
        altText: prepared.originalName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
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
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void load(q);
                  }
                }}
                placeholder="Search media..."
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => void load(q)}
              className="btn-secondary px-3 py-1.5 rounded-lg text-xs"
            >
              Filter
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={optimize}
                onChange={(e) => setOptimize(e.target.checked)}
              />
              Optimize (WebP max 2000px)
            </label>
            <label className="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={(e) => void handleUpload(e.target.files)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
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
              No media assets found. Upload a JPEG, PNG, WebP, or AVIF image above.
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
                      src={asset.url}
                      alt={asset.altText || asset.originalName}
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
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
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
