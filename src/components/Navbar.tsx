import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { gsap } from '../lib/gsap';
import { useTheme } from '../context/ThemeContext';
import { NextLoopLogo } from './NextLoopLogo';
import { PRODUCTS, SOLUTIONS } from '../data/corporate';

type DropdownKey = 'solutions' | 'products' | null;

export const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const location = useLocation();
  const progressRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setIsMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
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
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
    }`;

  return (
    <header
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        isScrolled || isMobileOpen || openMenu
          ? 'navbar-scrolled py-3'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        <Link to="/" aria-label="NextLoop IT Home" className="shrink-0">
          <NextLoopLogo size="md" />
        </Link>

        {/* Centered Clean Floating Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[var(--bg-nav-pill)] border border-[var(--border-subtle)]"
        >
          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'solutions' ? null : 'solutions'))}
            aria-expanded={openMenu === 'solutions'}
            aria-haspopup="menu"
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              openMenu === 'solutions' || location.pathname.startsWith('/solutions')
                ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
            }`}
          >
            Solutions
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                openMenu === 'solutions' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setOpenMenu((prev) => (prev === 'products' ? null : 'products'))}
            aria-expanded={openMenu === 'products'}
            aria-haspopup="menu"
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              openMenu === 'products' || location.pathname.startsWith('/products')
                ? 'text-[var(--accent-primary)] bg-[var(--accent-soft)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60'
            }`}
          >
            Products
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                openMenu === 'products' ? 'rotate-180' : ''
              }`}
            />
          </button>

          <NavLink to="/case-studies" className={linkClass}>
            Case Studies
          </NavLink>
          <NavLink to="/insights" className={linkClass}>
            Insights
          </NavLink>
          <NavLink to="/tools" className={linkClass}>
            Tools
          </NavLink>
          <NavLink to="/company" className={linkClass}>
            Company
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/contact"
            className="hidden md:inline-flex items-center gap-1.5 btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
          >
            Start a Project
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileOpen}
            className="lg:hidden w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] flex items-center justify-center"
          >
            {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Mega Dropdown */}
      {openMenu && (
        <div
          role="menu"
          className="hidden lg:block max-w-5xl mx-auto mt-3 px-4"
        >
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl p-6">
            {openMenu === 'solutions' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    Technology Solutions &amp; Engineering Services
                  </span>
                  <Link
                    to="/solutions"
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    View all solutions <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {SOLUTIONS.map((sol) => (
                    <Link
                      key={sol.id}
                      role="menuitem"
                      to={`/solutions#${sol.id}`}
                      className="p-3.5 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                          <sol.icon className="w-4 h-4" />
                        </div>
                        <span className="font-display font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {sol.shortTitle}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                        {sol.summary}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    NextLoop Product Ecosystem
                  </span>
                  <Link
                    to="/products"
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Explore all products <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {PRODUCTS.map((product) => (
                    <Link
                      key={product.slug}
                      role="menuitem"
                      to={`/products/${product.slug}`}
                      className="p-3.5 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-display font-semibold text-sm text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {product.name}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                            product.status === 'live'
                              ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                              : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          }`}
                        >
                          {product.status === 'live' ? 'Live' : 'Upcoming'}
                        </span>
                      </div>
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

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 shadow-2xl max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {[
              { label: 'Home', to: '/' },
              { label: 'Solutions', to: '/solutions' },
              { label: 'Products', to: '/products' },
              { label: 'Case Studies', to: '/case-studies' },
              { label: 'Insights', to: '/insights' },
              { label: 'Free Tools', to: '/tools' },
              { label: 'Company', to: '/company' },
              { label: 'Contact', to: '/contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${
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
            <Link
              to="/contact"
              className="btn-primary mt-3 py-3 px-4 rounded-xl text-sm font-semibold text-center inline-flex items-center justify-center gap-2"
            >
              Start a Project <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
