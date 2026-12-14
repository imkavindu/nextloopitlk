import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import { fetchAuditLogs, type AuditLogEntry } from '../../admin/api';

export const AdminSectionPlaceholder = ({
  title,
  permission,
  stageLabel,
  description,
  isAuditLogs = false,
}: {
  title: string;
  permission: string;
  stageLabel: string;
  description: string;
  isAuditLogs?: boolean;
}) => {
  const { hasPermission } = useAdminAuth();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(isAuditLogs);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuditLogs || !hasPermission(permission)) {
      setLoading(false);
      return;
    }
    fetchAuditLogs(1, 25)
      .then((res) => setLogs(res.logs))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load audit logs.'))
      .finally(() => setLoading(false));
  }, [isAuditLogs, hasPermission, permission]);

  if (!hasPermission(permission)) {
    return (
      <AdminLayout title={title}>
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: your current role does not have `{permission}` permission.</span>
        </div>
      </AdminLayout>
    );
  }

  if (isAuditLogs) {
    return (
      <AdminLayout title={title}>
        <div className="surface-card rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-6 text-sm text-[var(--text-muted)]">Loading audit logs...</div>
          ) : error ? (
            <div className="p-6 text-sm text-red-400">{error}</div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-mono text-xs text-[#078CE5] mr-2">{log.action}</span>
                    <span className="text-[var(--text-primary)]">{log.actorEmail}</span>
                    <span className="text-xs text-[var(--text-muted)] ml-2">
                      [{log.actorRole}] · {log.resourceType}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] font-mono">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={title}>
      <div className="surface-card rounded-xl p-6 sm:p-8 space-y-3">
        <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#078CE5]">
          {stageLabel}
        </span>
        <h2 className="font-editorial font-semibold text-xl text-[var(--text-primary)]">{title}</h2>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
          {description}
        </p>
      </div>
    </AdminLayout>
  );
};
