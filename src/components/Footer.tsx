import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO, PRODUCTS } from '../data/corporate';

export const Footer = () => {
  return (
    <footer className="band-obsidian w-full relative z-20 border-t border-[var(--border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Top Architectural Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--border-subtle)]">
          <div className="lg:col-span-4 space-y-4">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> {COMPANY_INFO.legalName}
            </span>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
              Private limited technology company in {COMPANY_INFO.country} engineering custom
              software, scalable web platforms, multi-tenant SaaS products, and AI automation.
            </p>
            <div className="space-y-1.5 pt-2 font-mono text-xs text-[var(--text-muted)]">
              <div>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  {COMPANY_INFO.email}
                </a>
              </div>
              <div>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </div>
              <div>{COMPANY_INFO.country} • Est. {COMPANY_INFO.foundedDisplay}</div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {[
                { label: '01 Company', to: '/company' },
                { label: '02 Solutions', to: '/solutions' },
                { label: '03 Products', to: '/products' },
                { label: '04 Our Work', to: '/case-studies' },
                { label: '05 Insights', to: '/insights' },
                { label: '06 Free Tools', to: '/tools' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-[var(--text-primary)] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Product Ecosystem
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/products/${p.slug}`}
                    className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-2"
                  >
                    <span>{p.name}</span>
                    {p.status === 'upcoming' && (
                      <span className="font-mono text-[10px] uppercase text-[var(--accent-primary)]">
                        [Soon]
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Connect &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {COMPANY_INFO.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1"
                  >
                    {s.label} <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </a>
                </li>
              ))}
              <li className="pt-2">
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

        {/* Oversized Editorial NEXTLOOP Wordmark */}
        <div className="py-10 sm:py-12 border-b border-[var(--border-subtle)] overflow-hidden select-none">
          <div className="font-display font-extrabold uppercase tracking-[-0.045em] leading-[0.86] text-[clamp(3.2rem,14.5vw,13rem)] text-[var(--text-primary)] flex items-baseline justify-between">
            <span>
              NEXTLOOP<span className="text-[var(--accent-primary)]">.</span>
            </span>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
          <span>© 2026 {COMPANY_INFO.legalName}. All rights reserved.</span>
          <span>Colombo / {COMPANY_INFO.country} — Built on React + WebGL</span>
        </div>
      </div>
    </footer>
  );
};
