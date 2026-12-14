import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import {
  deleteAdminInquiry,
  fetchAdminInquiries,
  updateAdminInquiry,
  type ContactInquiryRecord,
} from '../../admin/api';

export const AdminInquiriesPage = () => {
  const { hasPermission } = useAdminAuth();
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const canRead = hasPermission('inquiries:read');
  const canManage = hasPermission('inquiries:manage');

  const load = useCallback(async () => {
    if (!canRead) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminInquiries({ q, status: statusFilter, page, limit: 20 });
      setInquiries(res.inquiries);
      setTotal(res.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load contact inquiries.');
    } finally {
      setLoading(false);
    }
  }, [canRead, q, statusFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (inq: ContactInquiryRecord, nextStatus: string) => {
    try {
      await updateAdminInquiry(inq.id, { status: nextStatus });
      setMsg(`Updated status for ${inq.email} to ${nextStatus}.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update inquiry.');
    }
  };

  const handleDelete = async (inq: ContactInquiryRecord) => {
    if (!window.confirm(`Delete inquiry from ${inq.email}?`)) return;
    try {
      await deleteAdminInquiry(inq.id);
      setMsg('Inquiry removed.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete inquiry.');
    }
  };

  if (!canRead) {
    return (
      <AdminLayout title="Contact Inquiries">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: `inquiries:read` permission is required.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Contact Inquiries">
      <div className="space-y-6">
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
              placeholder="Search name, email, company..."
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
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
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

        <div className="space-y-4">
          {loading ? (
            <div className="surface-card rounded-xl p-6 text-sm text-[var(--text-muted)]">
              Loading inquiries...
            </div>
          ) : inquiries.length === 0 ? (
            <div className="surface-card rounded-xl p-8 text-center text-sm text-[var(--text-muted)]">
              No contact inquiries recorded yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="surface-card rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      {inq.name}{' '}
                      <span className="text-xs font-normal text-[var(--text-muted)]">
                        &lt;{inq.email}&gt; {inq.company ? `· ${inq.company}` : ''}
                      </span>
                    </div>
                    <div className="text-xs text-[#078CE5] mt-0.5">
                      {inq.service} · {new Date(inq.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {canManage && (
                    <div className="flex items-center gap-2">
                      <select
                        value={inq.status}
                        onChange={(e) => void handleStatusChange(inq, e.target.value)}
                        className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleDelete(inq)}
                        className="p-1.5 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10"
                        aria-label={`Delete inquiry from ${inq.email}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg p-3.5">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </div>

        {total > 20 && (
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>
              Page {page} · {total} inquiries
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
                disabled={page * 20 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 rounded disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
