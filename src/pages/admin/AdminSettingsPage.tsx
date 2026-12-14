import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { AdminLayout } from '../../admin/AdminLayout';
import { useAdminAuth } from '../../admin/AdminAuthContext';
import { fetchWebsiteSettings, saveWebsiteSetting } from '../../admin/api';

export const AdminSettingsPage = () => {
  const { hasPermission } = useAdminAuth();
  const [legalName, setLegalName] = useState('NextLoop IT (Pvt) Ltd');
  const [domain, setDomain] = useState('https://www.nextloopit.com');
  const [contactEmail, setContactEmail] = useState('hello@nextloopit.com');
  const [phoneDisplay, setPhoneDisplay] = useState('+94 78 892 0777');
  const [defaultMetaTitle, setDefaultMetaTitle] = useState(
    'NextLoop IT (Pvt) Ltd | Quietly Engineered Software for Ambitious Teams'
  );
  const [defaultMetaDesc, setDefaultMetaDesc] = useState(
    'Custom software, scalable web and e-commerce platforms, SaaS systems, and AI automation.'
  );
  const [googleSiteVerification, setGoogleSiteVerification] = useState('');
  const [bingSiteVerification, setBingSiteVerification] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const canManage = hasPermission('settings:manage');

  useEffect(() => {
    if (!canManage) {
      setLoading(false);
      return;
    }
    fetchWebsiteSettings()
      .then((res) => {
        const profile = res.settings.find((s) => s.key === 'site_profile')?.value;
        if (profile) {
          if (typeof profile.legalName === 'string') setLegalName(profile.legalName);
          if (typeof profile.domain === 'string') setDomain(profile.domain);
          if (typeof profile.contactEmail === 'string') setContactEmail(profile.contactEmail);
          if (typeof profile.phoneDisplay === 'string') setPhoneDisplay(profile.phoneDisplay);
        }
        const seo = res.settings.find((s) => s.key === 'seo_defaults')?.value;
        if (seo) {
          if (typeof seo.defaultMetaTitle === 'string') setDefaultMetaTitle(seo.defaultMetaTitle);
          if (typeof seo.defaultMetaDesc === 'string') setDefaultMetaDesc(seo.defaultMetaDesc);
          if (typeof seo.googleSiteVerification === 'string') {
            setGoogleSiteVerification(seo.googleSiteVerification);
          }
          if (typeof seo.bingSiteVerification === 'string') {
            setBingSiteVerification(seo.bingSiteVerification);
          }
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load settings.');
      })
      .finally(() => setLoading(false));
  }, [canManage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMsg('');
    try {
      await Promise.all([
        saveWebsiteSetting({
          key: 'site_profile',
          value: { legalName, domain, contactEmail, phoneDisplay },
          description: 'Core corporate identity and contact configuration.',
        }),
        saveWebsiteSetting({
          key: 'seo_defaults',
          value: {
            defaultMetaTitle,
            defaultMetaDesc,
            googleSiteVerification: googleSiteVerification.trim(),
            bingSiteVerification: bingSiteVerification.trim(),
          },
          description: 'Default fallback SEO metadata and search engine verification tokens.',
        }),
      ]);
      setMsg('Website settings saved to PostgreSQL.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (!canManage) {
    return (
      <AdminLayout title="Website Settings">
        <div className="surface-card rounded-xl p-6 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <span>Access denied: Super Admin permissions are required for website settings.</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Website Settings">
      {loading ? (
        <div className="surface-card rounded-xl p-6 text-sm text-[var(--text-muted)]">
          Loading settings...
        </div>
      ) : (
        <form onSubmit={handleSave} className="surface-card rounded-xl p-6 sm:p-8 space-y-6 max-w-3xl">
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
            <h2 className="font-editorial font-semibold text-lg text-[var(--text-primary)]">
              Corporate Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Legal Name</label>
                <input
                  type="text"
                  required
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Primary URL</label>
                <input
                  type="url"
                  required
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Contact Email</label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Phone Display</label>
                <input
                  type="text"
                  required
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5">
            <h2 className="font-editorial font-semibold text-lg text-[var(--text-primary)]">
              SEO Defaults
            </h2>
            <div className="space-y-3">
              <input
                type="text"
                value={defaultMetaTitle}
                onChange={(e) => setDefaultMetaTitle(e.target.value)}
                placeholder="Default SEO title"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={defaultMetaDesc}
                onChange={(e) => setDefaultMetaDesc(e.target.value)}
                placeholder="Default meta description"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Google Search Console Verification Token
                  </label>
                  <input
                    type="text"
                    value={googleSiteVerification}
                    onChange={(e) => setGoogleSiteVerification(e.target.value)}
                    placeholder="google-site-verification token value"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Bing Webmaster Verification Token (msvalidate.01)
                  </label>
                  <input
                    type="text"
                    value={bingSiteVerification}
                    onChange={(e) => setBingSiteVerification(e.target.value)}
                    placeholder="Bing msvalidate.01 token value"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Verification meta tags are automatically emitted in initial server HTML when populated.
                Server environment variables GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION take precedence if set.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-5 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
};
