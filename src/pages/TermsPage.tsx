import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { COMPANY_INFO } from '../data/corporate';

export const TermsPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24 min-h-screen">
      <SEOHead
        title="Terms & Conditions"
        description="Terms and Conditions governing use of the NextLoop IT (Pvt) Ltd corporate website and digital services."
        path="/terms"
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
            <span className="eyebrow">Legal</span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs font-mono text-[var(--text-muted)]">
              {COMPANY_INFO.legalName} • Last Updated: December 2026
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                1. Website Use
              </h2>
              <p>
                This website is operated by {COMPANY_INFO.legalName} ({COMPANY_INFO.country}). By
                accessing or using this website, you agree to use its content, inquiry forms, and
                interactive tools lawfully and without attempting to disrupt service availability or
                security controls.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                2. Intellectual Property
              </h2>
              <p>
                All branding, text, custom graphics, and software architecture presented on this
                website are the property of {COMPANY_INFO.legalName} unless otherwise attributed.
                Unauthorized reproduction or redistribution is prohibited.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                3. Products &amp; Project Engagements
              </h2>
              <p>
                Commercial software engagements, SaaS subscriptions, and consulting deliverables are
                governed by separate written agreements executed between {COMPANY_INFO.legalName} and
                the client. Upcoming platforms marked as in development are subject to change prior
                to general availability.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                4. Limitation of Liability
              </h2>
              <p>
                Information on this website is provided for general corporate overview purposes.
                {COMPANY_INFO.legalName} is not liable for indirect or consequential damages arising
                from temporary website unavailability or external third-party links.
              </p>
            </section>

            <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="text-base font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4" /> {COMPANY_INFO.email}
              </a>
              <Link
                to="/privacy-policy"
                className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] underline"
              >
                View Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
