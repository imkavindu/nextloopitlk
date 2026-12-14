import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Code2, Menu, Moon, Sun, X } from 'lucide-react';
import { gsap } from '../lib/gsap';
import { useTheme } from '../context/ThemeContext';
import { PRODUCTS } from '../data/corporate';

const PRIMARY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Company', to: '/company' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Case Studies', to: '/case-studies' },
  { label: 'Insights', to: '/insights' },
  { label: 'Free Tools', to: '/tools' },
  { label: 'Contact', to: '/contact' },
] as const;

export const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const location = useLocation();
  const progressRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMobileOpen(false);
    setIsProductsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsProductsOpen(false);
        setIsMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsProductsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!progressRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    });
    return () => ctx.revert();
  }, [location.pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-[var(--accent-primary)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileOpen ? 'navbar-scrolled py-3' : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group" aria-label="NextLoop IT Home">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#6d28d9] flex items-center justify-center shadow-sm">
            <Code2 className="text-white w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="text-lg font-display font-bold tracking-tight text-[var(--text-primary)] block">
              NextLoop <span className="text-accent-gradient">IT</span>
            </span>
            <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-[var(--text-muted)] hidden sm:block">
              (Pvt) Ltd
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/company" className={linkClass}>
            Company
          </NavLink>
          <NavLink to="/solutions" className={linkClass}>
            Solutions
          </NavLink>

          {/* Accessible Products Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsProductsOpen((prev) => !prev)}
              aria-expanded={isProductsOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 text-sm font-medium transition-colors ${
                location.pathname.startsWith('/products')
                  ? 'text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Products
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isProductsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isProductsOpen && (
              <div
                role="menu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[440px] rounded-2xl surface-card p-3 shadow-2xl border border-[var(--border-strong)]"
              >
                <div className="grid grid-cols-1 gap-1">
                  {PRODUCTS.map((product) => (
                    <Link
                      key={product.slug}
                      role="menuitem"
                      to={`/products/${product.slug}`}
                      className="flex items-start justify-between gap-3 p-2.5 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                          {product.name}
                          <span
                            className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                              product.status === 'live'
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : 'bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]'
                            }`}
                          >
                            {product.status === 'live' ? 'Live' : 'Upcoming'}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-1">
                          {product.tagline}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-1" />
                    </Link>
                  ))}
                </div>
                <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] px-2">
                  <Link
                    to="/products"
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Explore full product ecosystem <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/case-studies" className={linkClass}>
            Case Studies
          </NavLink>
          <NavLink to="/insights" className={linkClass}>
            Insights
          </NavLink>
          <NavLink to="/tools" className={linkClass}>
            Free Tools
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center gap-1.5 btn-primary px-4 py-2 rounded-lg text-sm font-semibold"
          >
            Book Consultation
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileOpen}
            className="lg:hidden w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center"
          >
            {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Bar */}
      <div
        ref={progressRef}
        aria-hidden
        className={`scroll-progress absolute bottom-0 left-0 h-[2px] w-full scale-x-0 transition-opacity duration-200 ${
          isScrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 shadow-2xl max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 opacity-50" />
              </NavLink>
            ))}
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <span>Products</span>
              <ArrowRight className="w-4 h-4 opacity-50" />
            </NavLink>
            <Link
              to="/contact"
              className="btn-primary mt-3 py-2.5 px-4 rounded-lg text-sm font-semibold text-center"
            >
              Schedule a Consultation
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
