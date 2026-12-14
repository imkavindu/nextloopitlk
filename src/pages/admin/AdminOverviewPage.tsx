import { useEffect, useState } from 'react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import {
  fetchAdminOverview,
  type AdminOverviewMetrics,
  type AuditLogEntry,
} from '../../admin/api';

export const AdminOverviewPage = () => {
  const { hasPermission } = useAdminAuth();
  const [metrics, setMetrics] = useState<AdminOverviewMetrics | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminOverview()
      .then((res) => {
        if (!active) return;
        setMetrics(res.metrics);
        setLogs(res.recentLogs || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard metrics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statCards = metrics
    ? [
        {
          label: 'Blog Posts',
          value: metrics.postsTotal,
          sub: `${metrics.postsPublished} published`,
        },
        {
          label: 'Projects',
          value: metrics.projectsTotal,
          sub: `${metrics.projectsPublished} published`,
        },
        {
          label: 'Media Assets',
          value: metrics.mediaTotal,
          sub: 'Stored in library',
        },
        {
          label: 'Contact Inquiries',
          value: metrics.inquiriesTotal,
          sub: `${metrics.inquiriesNew} unread`,
        },
        {
          label: 'News Queue',
          value: metrics.newsPending,
          sub: 'Pending review',
        },
        {
          label: 'Staff Accounts',
          value: metrics.staffTotal,
          sub: 'Provisioned staff',
        },
      ]
    : [];

  return (
    <AdminLayout title="Overview">
      <div className="space-y-8">
        {loading && (
          <div className="surface-card rounded-xl p-6 text-sm text-[var(--text-muted)]">
            Loading live database metrics...
          </div>
        )}

        {error && (
          <div className="rounded-xl p-4 bg-red-500/10 border border-red-500/25 text-sm text-red-400">
            {error}
          </div>
        )}

        {metrics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {statCards.map((card) => (
              <div key={card.label} className="surface-card rounded-xl p-5 space-y-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">{card.label}</span>
                <div className="font-editorial font-semibold text-3xl text-[var(--text-primary)]">
                  {card.value}
                </div>
                <span className="text-xs text-[var(--text-secondary)] block">{card.sub}</span>
              </div>
            ))}
          </div>
        )}

        {hasPermission('audit:read') && (
          <section className="surface-card rounded-xl p-6 space-y-4">
            <h2 className="font-editorial font-semibold text-lg text-[var(--text-primary)]">
              Recent Audit Activity
            </h2>
            {logs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No audit events recorded yet.</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <span className="font-mono text-xs text-[#078CE5] mr-2">{log.action}</span>
                      <span className="text-[var(--text-primary)]">{log.actorEmail}</span>
                      <span className="text-[var(--text-muted)] ml-2 text-xs">
                        ({log.resourceType})
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </AdminLayout>
  );
};
