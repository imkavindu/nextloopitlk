import { useState, type ReactNode } from 'react';
import { NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderKanban,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Moon,
  Newspaper,
  Settings,
  Shield,
  Sun,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { NextLoopLogo } from '../components/NextLoopLogo';
import { SEOHead } from '../components/SEOHead';
import { useTheme } from '../context/ThemeContext';
import { useAdminAuth } from './AdminAuthContext';
import { changeOwnPassword } from './api';

interface AdminNavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  permission: string;
  end?: boolean;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, permission: 'overview:read', end: true },
  { label: 'Blog Posts', to: '/admin/posts', icon: FileText, permission: 'posts:read' },
  { label: 'Categories', to: '/admin/categories', icon: Tag, permission: 'categories:manage' },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban, permission: 'projects:read' },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon, permission: 'media:read' },
  { label: 'Tech News', to: '/admin/news', icon: Newspaper, permission: 'news:read' },
  { label: 'Inquiries', to: '/admin/inquiries', icon: Mail, permission: 'inquiries:read' },
  { label: 'Staff Users', to: '/admin/users', icon: Users, permission: 'users:manage' },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: Shield, permission: 'audit:read' },
  { label: 'Settings', to: '/admin/settings', icon: Settings, permission: 'settings:manage' },
];

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  blog_manager: 'Blog Manager',
  project_manager: 'Project Manager',
};

export function AdminLayout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { user, loading, hasPermission, logout, refresh } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwStatus, setPwStatus] = useState<{ ok?: string; err?: string }>({});
  const [pwSaving, setPwSaving] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center">
        <SEOHead title={`${title} — Admin`} description="Private staff workspace" path="/admin" noIndex />
        <span className="text-xs font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
          Verifying staff session...
        </span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => hasPermission(item.permission));

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    setPwStatus({});
    try {
      await changeOwnPassword(currentPw, newPw);
      setPwStatus({ ok: 'Password updated cleanly.' });
      setCurrentPw('');
      setNewPw('');
      await refresh();
    } catch (err) {
      setPwStatus({ err: err instanceof Error ? err.message : 'Unable to update password.' });
    } finally {
      setPwSaving(false);
    }
  };

  const sidebarBody = (
    <div className="h-full flex flex-col justify-between p-4 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="space-y-0.5">
            <NextLoopLogo size="sm" />
            <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-[var(--text-muted)] pl-1">
              Staff Console
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[#078ce5]/30'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-transparent'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
        <div className="px-2 space-y-0.5">
          <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {user.name}
          </div>
          <div className="text-xs text-[var(--text-muted)] truncate">{user.email}</div>
          <span className="inline-block mt-1 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
            {ROLE_LABELS[user.role] || user.role}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPwOpen(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <KeyRound className="w-3.5 h-3.5" /> Password
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      <SEOHead title={`${title} — Admin`} description="Private NextLoop IT staff console" path="/admin" noIndex />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full">{sidebarBody}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-editorial font-semibold text-lg sm:text-xl text-[var(--text-primary)]">
              {title}
            </h1>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Password Change Modal */}
      {pwOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Change password"
        >
          <div className="surface-card rounded-2xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Change Password
              </h2>
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]" htmlFor="cur-pw">
                  Current Password
                </label>
                <input
                  id="cur-pw"
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]" htmlFor="new-pw">
                  New Password (min 10 characters)
                </label>
                <input
                  id="new-pw"
                  type="password"
                  required
                  minLength={10}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              {pwStatus.err && <p className="text-xs text-red-400">{pwStatus.err}</p>}
              {pwStatus.ok && <p className="text-xs text-[#00B69B]">{pwStatus.ok}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwOpen(false)}
                  className="btn-secondary px-4 py-2 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="btn-primary px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                >
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
