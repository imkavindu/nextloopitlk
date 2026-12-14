import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { gsap } from '../lib/gsap';
import { useTheme } from '../context/ThemeContext';
import { PRODUCTS, SOLUTIONS } from '../data/corporate';

type MegaMenuKey = 'solutions' | 'products' | null;

export const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MegaMenuKey>(null);
  const location = useLocation();
  const progressRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsMobileOpen(false);
    setActiveMenu(null);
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
        setActiveMenu(null);
        setIsMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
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

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
      isActive
        ? 'text-[var(--text-primary)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled || isMobileOpen || activeMenu
          ? 'navbar-scrolled py-3'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 shrink-0 group"
          aria-label="NextLoop IT Home"
        >
          <span className="grid grid-cols-2 gap-0.5 w-4 h-4 shrink-0" aria-hidden>
            <span className="bg-[var(--text-primary)]" />
            <span className="bg-[var(--text-primary)]" />
            <span className="bg-[var(--text-primary)]" />
            <span className="bg-[var(--accent-primary)]" />
          </span>
          <span className="font-display font-bold text-base sm:text-lg tracking-[0.06em] uppercase text-[var(--text-primary)]">
            NEXTLOOP
          </span>
        </Link>

        {/* Desktop Numbered Navigation */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-6">
          <NavLink to="/company" className={navItemClass}>
            <span className="text-[var(--accent-primary)]">01</span> Company
          </NavLink>

          <button
            type="button"
            onClick={() => setActiveMenu((prev) => (prev === 'solutions' ? null : 'solutions'))}
            aria-expanded={activeMenu === 'solutions'}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <span className="text-[var(--accent-primary)]">02</span> Solutions
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                activeMenu === 'solutions' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setActiveMenu((prev) => (prev === 'products' ? null : 'products'))}
            aria-expanded={activeMenu === 'products'}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <span className="text-[var(--accent-primary)]">03</span> Products
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                activeMenu === 'products' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <NavLink to="/case-studies" className={navItemClass}>
            <span className="text-[var(--accent-primary)]">04</span> Our Work
          </NavLink>

          <NavLink to="/insights" className={navItemClass}>
            <span className="text-[var(--accent-primary)]">05</span> Insights
          </NavLink>

          <NavLink to="/tools" className={navItemClass}>
            <span className="text-[var(--accent-primary)]">06</span> Free Tools
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/contact"
            className="hidden md:inline-flex bracket-btn-outline"
          >
            <span>Start a Project</span>
            <span className="w-7 h-7 bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileOpen}
            className="xl:hidden inline-flex items-center gap-2 px-3 h-9 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono text-[11px] uppercase tracking-[0.14em]"
          >
            <span>{isMobileOpen ? 'Close' : 'Menu'}</span>
            {isMobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Desktop Animated Mega Menu */}
      {activeMenu && (
        <div
          role="menu"
          className="hidden xl:block border-t border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] mt-3 shadow-2xl"
        >
          <div className="max-w-[1400px] mx-auto px-8 py-8">
            {activeMenu === 'solutions' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" /> 02 / Solutions &amp; Engineering Practices
                  </span>
                  <Link
                    to="/solutions"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    View All Solutions <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                  {SOLUTIONS.map((sol, idx) => (
                    <Link
                      key={sol.id}
                      role="menuitem"
                      to={`/solutions#${sol.id}`}
                      className="bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] p-5 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs text-[var(--accent-primary)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
                      </div>
                      <h3 className="font-display font-bold text-base text-[var(--text-primary)] mb-1.5">
                        {sol.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                        {sol.summary}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" /> 03 / NextLoop Product Ecosystem
                  </span>
                  <Link
                    to="/products"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Explore Ecosystem <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                  {PRODUCTS.map((product) => (
                    <Link
                      key={product.slug}
                      role="menuitem"
                      to={`/products/${product.slug}`}
                      className="bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] p-5 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          {product.category}
                        </span>
                        <span
                          className={`font-mono text-[10px] uppercase px-1.5 py-0.5 ${
                            product.status === 'live'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          }`}
                        >
                          {product.status === 'live' ? 'Live' : 'Upcoming'}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[var(--text-primary)] mb-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                        {product.tagline}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scroll Progress Indicator */}
      <div
        ref={progressRef}
        aria-hidden
        className={`scroll-progress absolute bottom-0 left-0 h-[2px] w-full scale-x-0 transition-opacity duration-200 ${
          isScrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Mobile Navigation Drawer */}
      {isMobileOpen && (
        <div className="xl:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 sm:px-6 py-5 shadow-2xl max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="divide-y divide-[var(--border-subtle)]">
            {[
              { num: '00', label: 'Home', to: '/' },
              { num: '01', label: 'Company', to: '/company' },
              { num: '02', label: 'Solutions', to: '/solutions' },
              { num: '03', label: 'Products', to: '/products' },
              { num: '04', label: 'Our Work', to: '/case-studies' },
              { num: '05', label: 'Insights', to: '/insights' },
              { num: '06', label: 'Free Tools', to: '/tools' },
              { num: '07', label: 'Contact', to: '/contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `py-3.5 flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] ${
                    isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <span className="text-[var(--accent-primary)]">{item.num}</span>
                  <span>{item.label}</span>
                </span>
                <ArrowUpRight className="w-4 h-4 opacity-60" />
              </NavLink>
            ))}
          </nav>

          <div className="pt-5">
            <Link to="/contact" className="bracket-btn w-full">
              <span>Start a Project</span>
              <span className="w-8 h-8 bg-[#0a0a0b] text-white flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
