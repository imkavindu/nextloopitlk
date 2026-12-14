import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { NextLoopLogo } from './NextLoopLogo';
import { COMPANY_INFO } from '../data/corporate';
import { getPublishedProjects, getUpcomingPlatforms } from '../data/projects';

export const Footer = () => {
  const footerPlatforms = [...getPublishedProjects(), ...getUpcomingPlatforms()];

  return (
    <footer className="w-full relative z-20 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--border-subtle)]">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" aria-label="NextLoop IT Home" className="inline-block">
              <NextLoopLogo size="md" />
            </Link>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-sm">
              {COMPANY_INFO.legalName} designs and builds custom software, digital platforms, and
              AI-powered solutions from {COMPANY_INFO.country}.
            </p>
            <div className="space-y-2 pt-1 text-sm text-[var(--text-secondary)]">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="flex items-center gap-2 hover:text-[#078CE5] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#078CE5]" />
                {COMPANY_INFO.email}
              </a>
              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[#00B69B] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#00B69B]" />
                {COMPANY_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/company" className="hover:text-[var(--text-primary)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/solutions" className="hover:text-[var(--text-primary)] transition-colors">
                  Solutions
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="hover:text-[var(--text-primary)] transition-colors">
                  Engineering Work
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--text-primary)] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Ecosystem
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/products" className="hover:text-[var(--text-primary)] transition-colors">
                  Platform Overview
                </Link>
              </li>
              {footerPlatforms.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/products/${p.slug}`}
                    className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-2"
                  >
                    <span>{p.name}</span>
                    {p.status === 'upcoming' && (
                      <span className="text-[11px] text-[var(--text-muted)]">· Upcoming</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Publications &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              <li>
                <Link to="/insights" className="hover:text-[var(--text-primary)] transition-colors">
                  NextLoop Insights
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-[var(--text-primary)] transition-colors">
                  NextLoop Tools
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

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <p>© 2026 {COMPANY_INFO.legalName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            {COMPANY_INFO.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] inline-flex items-center gap-1 transition-colors"
              >
                {s.label} <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
