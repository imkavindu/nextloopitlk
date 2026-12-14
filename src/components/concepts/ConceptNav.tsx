import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { NextLoopLogo } from '../NextLoopLogo';
import { useTheme } from '../../context/ThemeContext';

export type ConceptNavVariant = 'editorial' | 'overlay' | 'minimal';

interface ConceptNavProps {
  variant: ConceptNavVariant;
}

const NAV_LINKS = [
  { label: 'Solutions', to: '/solutions' },
  { label: 'Products', to: '/products' },
  { label: 'Work', to: '/case-studies' },
  { label: 'Insights', to: '/insights' },
  { label: 'Company', to: '/company' },
] as const;

export const ConceptNav = ({ variant }: ConceptNavProps) => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const headerBg =
    variant === 'overlay' && !scrolled && !mobileOpen
      ? 'bg-transparent border-transparent'
      : variant === 'editorial'
        ? 'bg-[var(--bg-canvas)]/92 backdrop-blur-md border-[var(--border-subtle)]'
        : scrolled || mobileOpen
          ? 'bg-[var(--bg-canvas)]/92 backdrop-blur-md border-[var(--border-subtle)]'
          : 'bg-transparent border-transparent';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-300 ${headerBg}`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 h-18 sm:h-20 flex items-center justify-between gap-6">
        <Link to="/" aria-label="NextLoop IT Home" className="shrink-0">
          <NextLoopLogo size="md" />
        </Link>

        <nav aria-label="Concept navigation" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {variant === 'editorial' && (
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-primary)] border-b border-[var(--text-primary)] pb-0.5 hover:text-[#078CE5] hover:border-[#078CE5] transition-colors"
            >
              Start a project <ArrowUpRight className="w-4 h-4" />
            </Link>
          )}

          {variant === 'overlay' && (
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
            >
              Contact us
            </Link>
          )}

          {variant === 'minimal' && (
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-medium border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[#078CE5] hover:text-[#078CE5] transition-colors"
            >
              Get in touch
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="lg:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-6">
          <nav
            aria-label="Mobile concept navigation"
            className="flex flex-col divide-y divide-[var(--border-subtle)]"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-[var(--text-primary)] flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)]" />
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-4 py-3 text-center rounded-lg text-sm font-semibold bg-[var(--text-primary)] text-[var(--bg-canvas)]"
            >
              Start a project
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
