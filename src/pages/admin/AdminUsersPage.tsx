import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, Search, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import {
  createStaffUser,
  fetchStaffUsers,
  updateStaffUser,
  type StaffRole,
  type StaffUser,
} from '../../admin/api';

const ROLE_OPTIONS: Array<{ value: StaffRole; label: string }> = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'blog_manager', label: 'Blog Manager' },
  { value: 'project_manager', label: 'Project Manager' },
];

export const AdminUsersPage = () => {
  const { user: currentUser, hasPermission } = useAdminAuth();
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<StaffRole>('blog_manager');
  const [newPassword, setNewPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [resetTarget, setResetTarget] = useState<StaffUser | null>(null);
  const [resetPwValue, setResetPwValue] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchStaffUsers({ search, role: roleFilter });
      setStaff(data.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load staff accounts.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    if (hasPermission('users:manage')) {
      void loadUsers();
    } else {
      setLoading(false);
    }
  }, [hasPermission, loadUsers]);

  if (!hasPermission('users:manage')) {
    return (
      <AdminLayout title="Staff Management">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: Super Admin permissions are required to manage staff accounts.</span>
        </div>
      </AdminLayout>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    setActionMsg('');
    try {
      await createStaffUser({
        name: newName,
        email: newEmail,
        role: newRole,
        password: newPassword,
        mustChangePassword: true,
      });
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setShowCreate(false);
      setActionMsg('Staff account created successfully.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create staff user.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (target: StaffUser) => {
    setError('');
    setActionMsg('');
    try {
      await updateStaffUser(target.id, { isActive: !target.isActive });
      setActionMsg(
        `Account ${target.email} ${target.isActive ? 'disabled' : 're-enabled'}.`
      );
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update staff status.');
    }
  };

  const handleRoleChange = async (target: StaffUser, role: StaffRole) => {
    setError('');
    setActionMsg('');
    try {
      await updateStaffUser(target.id, { role });
      setActionMsg(`Updated role for ${target.email}.`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change role.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setError('');
    setActionMsg('');
    try {
      await updateStaffUser(resetTarget.id, {
        newPassword: resetPwValue,
        mustChangePassword: true,
      });
      setActionMsg(`Password reset for ${resetTarget.email}; active sessions revoked.`);
      setResetTarget(null);
      setResetPwValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  return (
    <AdminLayout title="Staff Management">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Create Staff Account
          </button>
        </div>

        {error && (
          <div className="rounded-xl p-3.5 bg-red-500/10 border border-red-500/25 text-xs text-red-400">
            {error}
          </div>
        )}
        {actionMsg && (
          <div className="rounded-xl p-3.5 bg-[var(--accent-teal-soft)] border border-[#00b69b]/30 text-xs text-[#00b69b]">
            {actionMsg}
          </div>
        )}

        {showCreate && (
          <form onSubmit={handleCreate} className="surface-card rounded-xl p-6 space-y-4">
            <h2 className="font-editorial font-semibold text-base text-[var(--text-primary)]">
              Create New Staff User
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="staff@nextloopit.com"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as StaffRole)}
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Initial password (10+ chars)"
                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <div className="surface-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Staff Member</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      Loading staff accounts...
                    </td>
                  </tr>
                ) : staff.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-4 text-center text-[var(--text-muted)]">
                      No matching staff accounts found.
                    </td>
                  </tr>
                ) : (
                  staff.map((member) => {
                    const isSelf = member.id === currentUser?.id;
                    return (
                      <tr key={member.id} className="hover:bg-[var(--bg-hover)]/40">
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[var(--text-primary)]">{member.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">{member.email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            disabled={isSelf}
                            value={member.role}
                            onChange={(e) =>
                              void handleRoleChange(member, e.target.value as StaffRole)
                            }
                            aria-label={`Role for ${member.email}`}
                            className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-md px-2.5 py-1.5 text-xs disabled:opacity-60"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-mono px-2 py-0.5 rounded ${
                              member.isActive
                                ? 'bg-[#00b69b]/15 text-[#00b69b]'
                                : 'bg-red-500/15 text-red-400'
                            }`}
                          >
                            {member.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(member);
                              setResetPwValue('');
                            }}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                          >
                            <KeyRound className="w-3.5 h-3.5" /> Reset Password
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => void handleToggleActive(member)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-40"
                          >
                            {member.isActive ? (
                              <>
                                <UserX className="w-3.5 h-3.5" /> Disable
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" /> Enable
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {resetTarget && (
          <form onSubmit={handleResetPassword} className="surface-card rounded-xl p-5 space-y-3">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Reset Password for {resetTarget.email}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="password"
                required
                minLength={10}
                value={resetPwValue}
                onChange={(e) => setResetPwValue(e.target.value)}
                placeholder="Enter new temporary password (10+ characters)"
                className="flex-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
              <button type="submit" className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold">
                Save New Password
              </button>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
};
