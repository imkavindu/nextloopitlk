import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Layers, Mail } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { COMPANY_INFO } from '../data/corporate';

const COLLECTED = ['Full Name', 'Email Address', 'Company / Organization (Optional)', 'Project Requirements & Inquiry Details'];

export const PrivacyPolicy = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24 min-h-screen">
      <SEOHead
        title="Privacy Policy"
        description="Privacy Policy for NextLoop IT (Pvt) Ltd describing how inquiry and consultation data is collected, protected, and used."
        path="/privacy-policy"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)] mb-8 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="surface-card p-7 sm:p-10 lg:p-12 rounded-2xl space-y-8">
          <div className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
            <span className="eyebrow">Legal &amp; Data Protection</span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
              Privacy Policy
            </h1>
            <p className="text-xs font-mono text-[var(--text-muted)]">
              {COMPANY_INFO.legalName} • Last Updated: December 2026
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            <p>
              {COMPANY_INFO.legalName} respects your privacy. Any information submitted through our
              website, consultation forms, or direct communication channels is used solely to
              respond to your inquiry, project request, or technical consultation.
            </p>

            <div className="p-5 rounded-xl bg-[var(--accent-soft)] border border-[var(--border-strong)]">
              <p className="font-semibold text-[var(--text-primary)] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                We do not sell, rent, or distribute your personal information to third parties.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)] flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-[var(--accent-primary)]" />
                Information Collected
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COLLECTED.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 bg-[var(--bg-elevated)] p-3.5 rounded-xl border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  >
                    <span className="w-1.5 h-1.5 bg-[var(--accent-primary)] rounded-full shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                Data Security &amp; Retention
              </h2>
              <p>
                Submitted information is transmitted over encrypted HTTPS connections and handled
                with server-side input validation and access controls. We retain inquiry records
                only as long as necessary to support active business communication and legal
                obligations.
              </p>
            </div>

            <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] mb-1">
                  Privacy Inquiries
                </p>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="text-base font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" /> {COMPANY_INFO.email}
                </a>
              </div>
              <Link to="/terms" className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] underline">
                View Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
