import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Lock } from 'lucide-react';
import { NextLoopLogo } from '../../components/NextLoopLogo';
import { SEOHead } from '../../components/SEOHead';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import { signInStaff } from '../../admin/api';

export const AdminLoginPage = () => {
  const { user, loading, refresh } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await signInStaff(email.trim().toLowerCase(), password);
      const staffUser = await refresh();
      if (!staffUser) {
        setError('Authentication succeeded, but the staff session could not be verified. Please refresh and try again.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center px-4 py-12">
      <SEOHead
        title="Staff Sign In — Private Admin"
        description="Restricted NextLoop IT staff authentication portal"
        path="/admin/login"
        noIndex
      />

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <NextLoopLogo size="lg" />
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
            <Lock className="w-3.5 h-3.5 text-[#078CE5]" />
            <span>Private Staff Console</span>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
              Sign in to continue
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Access is restricted to authorized NextLoop IT (Pvt) Ltd administrators and content
              managers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="text-xs font-medium text-[var(--text-secondary)]">
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@nextloopit.com"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-lg px-3.5 py-2.5"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg text-sm font-semibold bg-[#078CE5] hover:bg-[#0677c4] text-white transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Authenticating...
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
