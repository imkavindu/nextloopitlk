import { Link } from 'react-router-dom';
import { Code2, Facebook, Linkedin, Mail, Phone } from 'lucide-react';
import { COMPANY_INFO, PRODUCTS } from '../data/corporate';

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933zm-1.292 19.494h2.039L6.486 3.24H4.298l13.311 17.407z" />
  </svg>
);

export const Footer = () => {
  return (
    <footer className="w-full relative z-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[var(--border-subtle)]">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#6d28d9] flex items-center justify-center">
                <Code2 className="text-white w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-display font-bold text-[var(--text-primary)] block leading-none">
                  NextLoop <span className="text-accent-gradient">IT</span>
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  (Pvt) Ltd • {COMPANY_INFO.country}
                </span>
              </div>
            </Link>

            <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-sm">
              Building intelligent software, scalable digital platforms, and AI-powered business
              solutions engineered for long-term operational clarity.
            </p>

            <div className="space-y-2 pt-1 text-sm text-[var(--text-secondary)]">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="flex items-center gap-2 hover:text-[var(--accent-primary)] transition-colors"
              >
                <Mail className="w-4 h-4 text-[var(--accent-primary)]" />
                {COMPANY_INFO.email}
              </a>
              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[var(--accent-primary)] transition-colors"
              >
                <Phone className="w-4 h-4 text-[var(--accent-primary)]" />
                {COMPANY_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/company" className="hover:text-[var(--text-primary)] transition-colors">
                  About NextLoop IT
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-[var(--text-primary)] transition-colors">
                  Solutions &amp; Services
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-[var(--text-primary)] transition-colors">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--text-primary)] transition-colors">
                  Contact &amp; Consultation
                </Link>
              </li>
            </ul>
          </div>

          {/* Ecosystem */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)]">
              Product Ecosystem
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/products/${p.slug}`}
                    className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-2"
                  >
                    <span>{p.name}</span>
                    {p.status === 'upcoming' && (
                      <span className="text-[10px] font-mono uppercase text-[var(--accent-secondary)]">
                        Soon
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources & Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[var(--text-primary)]">
              Platforms &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/insights" className="hover:text-[var(--text-primary)] transition-colors">
                  NextLoop Insights
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-[var(--text-primary)] transition-colors">
                  Free Tools Directory
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[var(--text-primary)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[var(--text-primary)] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)] text-center sm:text-left">
            © 2026 {COMPANY_INFO.legalName}. All rights reserved.
          </p>

          <div className="flex items-center gap-2.5">
            <a
              href="https://www.linkedin.com/company/nextloopit/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="NextLoop IT on LinkedIn"
              className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="https://x.com/NextloopIT"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="NextLoop IT on X"
              className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
            >
              <XIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://web.facebook.com/nextloopit"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="NextLoop IT on Facebook"
              className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
            >
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
