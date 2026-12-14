import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { HeroCanvas } from '../components/HeroCanvas';
import { ContactFormCard } from '../components/ContactFormCard';
import { ProductShowcaseMockup } from '../components/ProductShowcaseMockup';
import { useGsapContext } from '../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../lib/gsap';
import {
  CASE_STUDIES,
  COMPANY_INFO,
  DEVELOPMENT_PROCESS,
  INSIGHT_EDITORIAL_TRACKS,
  PRODUCTS,
  SOLUTIONS,
  TECH_STACK_DIRECTORY,
  UPCOMING_TOOL_CATEGORIES,
  type TechCategory,
} from '../data/corporate';

const TECH_FILTERS: ReadonlyArray<'All' | TechCategory> = [
  'All',
  'Frontend',
  'Backend',
  'Database',
  'AI',
  'Cloud',
  'Design',
];

export const HomePage = () => {
  const [activeSolutionIdx, setActiveSolutionIdx] = useState(0);
  const [activeWorkIdx, setActiveWorkIdx] = useState(0);
  const [activeProcessIdx, setActiveProcessIdx] = useState(0);
  const [activeTechFilter, setActiveTechFilter] = useState<'All' | TechCategory>('All');
  const ecoTrackRef = useRef<HTMLDivElement>(null);

  const heroScope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: EASE.expo } });
    tl.from(el.querySelectorAll('[data-hero-line]'), {
      yPercent: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      clearProps: 'transform,opacity',
    }).from(
      el.querySelectorAll('[data-hero-meta]'),
      {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        clearProps: 'transform,opacity',
      },
      '-=0.45'
    );
  });

  const activeSolution = SOLUTIONS[activeSolutionIdx];
  const activeWork = CASE_STUDIES[activeWorkIdx];
  const activeProcess = DEVELOPMENT_PROCESS[activeProcessIdx];
  const studioProduct = PRODUCTS.find((p) => p.slug === 'nextloop-studio');
  const toolsProduct = PRODUCTS.find((p) => p.slug === 'nextloop-tools');

  const filteredTech =
    activeTechFilter === 'All'
      ? TECH_STACK_DIRECTORY
      : TECH_STACK_DIRECTORY.filter((t) => t.category === activeTechFilter);

  const scrollEcosystem = (dir: -1 | 1) => {
    if (!ecoTrackRef.current) return;
    ecoTrackRef.current.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <>
      <SEOHead
        title="NextLoop IT (Pvt) Ltd | Engineering What Comes Next"
        description="Intelligent software, digital products and AI-powered solutions for ambitious businesses by NextLoop IT (Pvt) Ltd."
        path="/"
      />

      {/* =====================================================================
          SECTION 01 — EDITORIAL INDUSTRIAL HERO
         ===================================================================== */}
      <section
        ref={heroScope}
        className="band-obsidian band-hero-adaptive relative pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-30 lg:pb-24 overflow-hidden border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Technical Top Strip */}
          <div
            data-hero-meta
            className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[var(--border-subtle)] font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]"
          >
            <span>[01] {COMPANY_INFO.legalName}</span>
            <span className="hidden md:inline">SOFTWARE • DIGITAL PRODUCTS • AI SYSTEMS</span>
            <span>COLOMBO — {COMPANY_INFO.country.toUpperCase()}</span>
          </div>

          {/* Monumental Split Composition Around Interactive 3D Core */}
          <div className="relative">
            <h1 className="sr-only">Engineering what comes next.</h1>

            {/* Upper-Left Oversized Display Word */}
            <div
              data-hero-line
              aria-hidden
              className="display-headline uppercase text-[clamp(2.5rem,8.4vw,7.4rem)] text-[var(--text-primary)] relative z-20 pointer-events-none"
            >
              ENGINEERING
            </div>

            {/* Central Draggable 3D Loop */}
            <div className="relative z-10 -my-6 sm:-my-10 lg:-my-16 max-w-2xl mx-auto">
              <HeroCanvas />
            </div>

            {/* Lower-Right Oversized Display Phrase */}
            <div
              data-hero-line
              aria-hidden
              className="display-headline uppercase text-[clamp(2.5rem,8.4vw,7.4rem)] text-[var(--text-primary)] text-left lg:text-right relative z-20 pointer-events-none"
            >
              WHAT COMES <span className="text-[var(--accent-primary)]">NEXT.</span>
            </div>
          </div>

          {/* Bottom Action & Metadata Bar */}
          <div
            data-hero-meta
            className="mt-10 sm:mt-12 pt-8 border-t border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
          >
            <div className="lg:col-span-6 space-y-6">
              <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed">
                Intelligent software, digital products and AI-powered solutions for ambitious
                businesses.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link to="/contact" className="bracket-btn">
                  <span>Start a Project</span>
                  <span className="w-8 h-8 bg-[#0a0a0b] text-white flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>

                <Link to="/case-studies" className="bracket-btn-outline">
                  <span>See Our Work</span>
                  <span className="w-8 h-8 bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-6 lg:border-l lg:border-[var(--border-subtle)] lg:pl-8">
              <div>
                <span className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)] block">
                  06
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Core Practices
                </span>
              </div>
              <div>
                <span className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)] block">
                  Live + R&amp;D
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Product Ecosystem
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)] block">
                  Est. 2026
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Private Limited
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 02 — PRODUCT ECOSYSTEM (HORIZONTAL INTERACTIVE SHOWCASE)
         ===================================================================== */}
      <section className="band-bone py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-2xl">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 02 / Product Ecosystem ]
              </span>
              <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                Platforms Built by NextLoop.
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollEcosystem(-1)}
                aria-label="Scroll products left"
                className="w-10 h-10 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollEcosystem(1)}
                aria-label="Scroll products right"
                className="w-10 h-10 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/products"
                className="ml-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
              >
                All Products <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div
            ref={ecoTrackRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
          >
            {PRODUCTS.map((product, idx) => (
              <article
                key={product.slug}
                className="group snap-start shrink-0 w-[86vw] sm:w-[400px] lg:w-[430px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em]">
                    <span className="text-[var(--text-muted)]">
                      {String(idx + 1).padStart(2, '0')} / {product.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 ${
                        product.status === 'live'
                          ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      }`}
                    >
                      {product.statusLabel}
                    </span>
                  </div>

                  <ProductShowcaseMockup slug={product.slug} />

                  <div>
                    <h3 className="font-display font-bold text-2xl text-[var(--text-primary)]">
                      {product.name}
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--accent-primary)] mt-1">
                      {product.plannedDomain ? `Planned: ${product.plannedDomain}` : product.tagline}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">
                      {product.summary}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-xs uppercase tracking-[0.1em]">
                  <Link
                    to={`/products/${product.slug}`}
                    className="text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1"
                  >
                    Overview <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  {product.status === 'live' && product.externalUrl && (
                    <a
                      href={product.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                    >
                      Live <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 — COMPANY INTRODUCTION (EDITORIAL STATEMENT)
         ===================================================================== */}
      <section className="band-obsidian py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 03 / Company ]
              </span>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                {COMPANY_INFO.legalName}
                <br />
                Founded {COMPANY_INFO.foundedDisplay} • {COMPANY_INFO.country}
              </p>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <h2 className="display-headline text-3xl sm:text-5xl lg:text-6xl text-[var(--text-primary)]">
                We engineer software systems built to outlast hype cycles.
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                <p>
                  {COMPANY_INFO.legalName} is a private limited technology company focused on custom
                  software engineering, modern web and e-commerce platforms, multi-tenant SaaS
                  products, and practical AI automation.
                </p>
                <p>
                  Because we architect and maintain our own software products alongside client
                  systems, every engagement is grounded in real production discipline, server-side
                  security, and clean technical handover.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                {[
                  { num: '01', title: 'Architecture-First', desc: 'Type-safe systems engineered for clean iteration.' },
                  { num: '02', title: 'Product Discipline', desc: 'Real operational rigor from live SaaS engineering.' },
                  { num: '03', title: 'Direct Partnership', desc: 'Transparent milestones with zero agency bloat.' },
                ].map((item) => (
                  <div key={item.num} className="bg-[var(--bg-canvas)] p-5 space-y-2">
                    <span className="font-mono text-xs text-[var(--accent-primary)]">{item.num}</span>
                    <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div>
                <Link to="/company" className="bracket-btn-outline">
                  <span>About NextLoop IT</span>
                  <span className="w-8 h-8 bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 04 — INTERACTIVE SOLUTIONS (NUMBERED SELECTOR + ISOMETRIC STACK)
         ===================================================================== */}
      <section className="band-obsidian py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12 space-y-3">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> [ 04 / Interactive Solutions ]
            </span>
            <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
              Capabilities Engineered to Scale.
            </h2>
          </div>

          {/* Desktop / Tablet Interactive Split */}
          <div className="hidden md:grid grid-cols-12 gap-10 items-center">
            <div className="col-span-6 space-y-6">
              <div className="font-mono text-xs tracking-[0.16em] text-[var(--text-muted)]">
                <span className="text-[var(--accent-primary)]">
                  {String(activeSolutionIdx + 1).padStart(2, '0')}
                </span>{' '}
                / {String(SOLUTIONS.length).padStart(2, '0')}
              </div>

              <h3 className="display-headline uppercase text-3xl lg:text-4xl text-[var(--text-primary)]">
                {activeSolution.title}
              </h3>

              <p className="text-sm lg:text-base text-[var(--text-secondary)] leading-relaxed min-h-[4.5rem]">
                {activeSolution.summary}
              </p>

              <div className="flex flex-wrap gap-2">
                {activeSolution.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] uppercase tracking-[0.1em] px-2.5 py-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  >
                    [ {tech} ]
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <Link to={`/solutions#${activeSolution.id}`} className="bracket-btn">
                  <span>Explore {activeSolution.shortTitle}</span>
                  <span className="w-8 h-8 bg-[#0a0a0b] text-white flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>

              {/* Numbered 01–06 Selector Grid */}
              <div className="pt-6 border-t border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                {SOLUTIONS.map((sol, idx) => {
                  const selected = idx === activeSolutionIdx;
                  return (
                    <button
                      key={sol.id}
                      type="button"
                      onClick={() => setActiveSolutionIdx(idx)}
                      className={`text-left px-3 py-2.5 border font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span className="text-[var(--accent-primary)] mr-1.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {sol.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pure CSS 3D Isometric Layered Stack (Reference-Inspired Original) */}
            <div className="col-span-6 iso-stage flex items-center justify-center min-h-[420px]">
              <div className="relative w-[340px] lg:w-[390px] h-[360px]">
                {SOLUTIONS.map((sol, idx) => {
                  const isActive = idx === activeSolutionIdx;
                  const topOffset = idx * 44;
                  return (
                    <button
                      key={sol.id}
                      type="button"
                      onClick={() => setActiveSolutionIdx(idx)}
                      aria-label={`Select ${sol.title}`}
                      style={{
                        top: `${topOffset}px`,
                        zIndex: isActive ? 20 : SOLUTIONS.length - idx,
                        transform: isActive
                          ? 'rotateX(55deg) rotateZ(-36deg) translateX(52px) translateY(-10px)'
                          : 'rotateX(55deg) rotateZ(-36deg) translateX(0px)',
                      }}
                      className={`iso-slab absolute left-6 w-[250px] lg:w-[290px] h-[165px] border p-4 flex flex-col justify-between text-left cursor-pointer ${
                        isActive
                          ? 'bg-[#2563eb] border-[#60a5fa] text-white shadow-2xl'
                          : 'bg-[#14161b] border-white/15 text-[#9ca3af] hover:border-white/35'
                      }`}
                    >
                      <span className="font-mono text-xs font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display font-bold text-sm uppercase tracking-[0.06em]">
                        {sol.layerLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Accessible Accordion */}
          <div className="md:hidden divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {SOLUTIONS.map((sol, idx) => {
              const open = idx === activeSolutionIdx;
              return (
                <div key={sol.id}>
                  <button
                    type="button"
                    onClick={() => setActiveSolutionIdx(idx)}
                    aria-expanded={open}
                    className="w-full py-4 flex items-center justify-between gap-3 text-left"
                  >
                    <span className="font-display font-bold text-base text-[var(--text-primary)] flex items-center gap-3">
                      <span className="font-mono text-xs text-[var(--accent-primary)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {sol.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--text-muted)] transition-transform ${
                        open ? 'rotate-180 text-[var(--accent-primary)]' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="pb-5 space-y-4">
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {sol.summary}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {sol.technologies.map((t) => (
                          <span
                            key={t}
                            className="font-mono text-[10px] uppercase px-2 py-0.5 border border-[var(--border-subtle)] text-[var(--text-muted)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/solutions#${sol.id}`}
                        className="inline-flex items-center gap-1 font-mono text-xs uppercase text-[var(--accent-primary)]"
                      >
                        Explore Practice <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 05 — SELECTED WORK (IMMERSIVE SPLIT SHOWCASE)
         ===================================================================== */}
      <section className="band-bone py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 05 / Selected Work ]
              </span>
              <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                Verified Production Systems.
              </h2>
            </div>
            <Link
              to="/case-studies"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              Full Case Studies <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Project Selector Tabs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)] mb-8">
            {CASE_STUDIES.map((cs, idx) => {
              const selected = idx === activeWorkIdx;
              return (
                <button
                  key={cs.slug}
                  type="button"
                  onClick={() => setActiveWorkIdx(idx)}
                  className={`p-4 text-left transition-colors ${
                    selected
                      ? 'bg-[#0a0a0b] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.14em] block mb-1 ${
                      selected ? 'text-[#60a5fa]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')} / {cs.category.split('&')[0].trim()}
                  </span>
                  <span className="font-display font-bold text-base block">
                    {cs.clientOrProduct}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Immersive Split Detail Frame */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                {activeWork.category}
              </span>
              <h3 className="display-headline text-2xl sm:text-4xl text-[var(--text-primary)]">
                {activeWork.title}
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {activeWork.approach}
              </p>

              <ul className="space-y-2 pt-2">
                {activeWork.deliverables.map((d) => (
                  <li
                    key={d}
                    className="text-xs sm:text-sm text-[var(--text-secondary)] flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link to={`/case-studies#${activeWork.slug}`} className="bracket-btn">
                  <span>Case Study Brief</span>
                  <span className="w-8 h-8 bg-[#0a0a0b] text-white flex items-center justify-center">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
                {activeWork.liveUrl && (
                  <a
                    href={activeWork.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1"
                  >
                    Visit Live System <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-4 sm:p-6 bg-[#0a0a0b] text-white border border-black/15">
                <ProductShowcaseMockup
                  slug={
                    activeWork.slug === 'omnidesk-commerce'
                      ? 'omnidesk'
                      : activeWork.slug === 'salonsync-saas'
                        ? 'salonsync'
                        : activeWork.slug === 'xeviocard-nfc'
                          ? 'xeviocard'
                          : 'shopx-lk'
                  }
                />
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                  <span>OPERATIONAL CONTEXT</span>
                  <span className="text-[#60a5fa]">VERIFIED BUILD</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mt-2">
                  {activeWork.challenge}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 06 — DEVELOPMENT PROCESS (INTERACTIVE TECHNICAL BOARD)
         ===================================================================== */}
      <section className="band-bone py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 06 / Development Process ]
              </span>
              <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                From Discovery to Production.
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                Select any phase on the engineering board to inspect how NextLoop structures
                delivery from initial architecture to ongoing support.
              </p>
            </div>

            <div className="flex items-baseline gap-2 font-mono">
              <span className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                STAGE
              </span>
              <span className="font-display font-bold text-4xl sm:text-5xl text-[var(--text-primary)]">
                {activeProcess.num}
              </span>
              <span className="text-xs text-[var(--text-muted)]">/ 05</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {DEVELOPMENT_PROCESS.map((stage, idx) => {
              const isActive = idx === activeProcessIdx;
              return (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => setActiveProcessIdx(idx)}
                  className={`text-left border p-4 flex flex-col justify-between gap-4 transition-all ${
                    isActive
                      ? 'bg-white border-[#0a0a0b] shadow-lg'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="space-y-3 w-full">
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] pb-2 border-b border-[var(--border-subtle)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <span className="text-[var(--accent-primary)] mr-1">{stage.num}</span>
                        {stage.title}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">{stage.code}</span>
                    </div>

                    {isActive ? (
                      <div className="p-3.5 bg-[#2563eb] text-white space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-blue-100">
                          <span>■ ACTIVE PHASE</span>
                          <span>{stage.code}</span>
                        </div>
                        <div className="font-display font-bold text-base uppercase">
                          {stage.title}
                        </div>
                        <p className="text-xs text-blue-50 leading-relaxed">{stage.summary}</p>
                      </div>
                    ) : (
                      <div className="h-20 border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        Click to Inspect
                      </div>
                    )}

                    <div className="space-y-2">
                      {stage.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)]"
                        >
                          <span className="font-mono text-[10px] text-[var(--text-muted)] block">
                            {task.id}
                          </span>
                          <span className="text-xs font-medium text-[var(--text-primary)]">
                            {task.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 07 — TECHNOLOGY STACK (FILTERABLE DIRECTORY)
         ===================================================================== */}
      <section className="band-obsidian py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 07 / Technology Stack ]
              </span>
              <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                Verified Engineering Stack.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Technology categories">
              {TECH_FILTERS.map((cat) => {
                const selected = cat === activeTechFilter;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTechFilter(cat)}
                    className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border transition-colors ${
                      selected
                        ? 'bg-[#2563eb] border-[#2563eb] text-white'
                        : 'bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
            {filteredTech.map((item) => (
              <div
                key={item.name}
                className="bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)] p-5 transition-colors space-y-2"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  [ {item.category} ]
                </span>
                <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                  {item.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 08 — NEXTLOOP STUDIO (UPCOMING AI SAAS SHOWCASE)
         ===================================================================== */}
      {studioProduct && (
        <section className="band-obsidian py-20 sm:py-28 border-b border-[var(--border-subtle)]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" /> [ 08 / NextLoop Studio ]
                  </span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    UPCOMING • {studioProduct.plannedDomain}
                  </span>
                </div>

                <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                  AI Workspace for Modern Business &amp; Marketing.
                </h2>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {studioProduct.overview}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link to="/products/nextloop-studio" className="bracket-btn">
                    <span>Platform Roadmap</span>
                    <span className="w-8 h-8 bg-[#0a0a0b] text-white flex items-center justify-center">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Link>
                  <Link
                    to="/contact"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Request Early Updates
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <ProductShowcaseMockup slug="nextloop-studio" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 09 — NEXTLOOP TOOLS (UPCOMING FREE TOOLS ECOSYSTEM)
         ===================================================================== */}
      {toolsProduct && (
        <section className="band-bone py-20 sm:py-28 border-b border-[var(--border-subtle)]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <span className="eyebrow">
                  <span className="eyebrow-dot" /> [ 09 / NextLoop Tools ]
                </span>
                <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                  Free Online Tools Ecosystem.
                </h2>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-primary)]">
                  Upcoming Standalone Platform — {toolsProduct.plannedDomain}
                </p>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {toolsProduct.summary}
                </p>
                <div className="pt-2">
                  <Link to="/tools" className="bracket-btn-outline">
                    <span>Explore Tools Preview</span>
                    <span className="w-8 h-8 bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
                {UPCOMING_TOOL_CATEGORIES.map((cat, idx) => (
                  <div
                    key={cat.title}
                    className="bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-xs text-[var(--accent-primary)]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)] pt-3 border-t border-[var(--border-subtle)]">
                      {cat.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 10 — NEXTLOOP INSIGHTS (EDITORIAL PUBLICATION PREVIEW)
         ===================================================================== */}
      <section className="band-bone py-20 sm:py-28 border-b border-[var(--border-subtle)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <span className="eyebrow">
                <span className="eyebrow-dot" /> [ 10 / NextLoop Insights ]
              </span>
              <h2 className="display-headline uppercase text-3xl sm:text-5xl text-[var(--text-primary)]">
                Technology Publication Preview.
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                Editorial tracks prepared for our upcoming CMS and human-reviewed publication
                workflow. Zero fabricated articles are published prior to editorial launch.
              </p>
            </div>
            <Link to="/insights" className="bracket-btn-outline self-start md:self-auto">
              <span>Visit Insights</span>
              <span className="w-8 h-8 bg-[var(--text-primary)] text-[var(--bg-canvas)] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
            {INSIGHT_EDITORIAL_TRACKS.map((track) => (
              <div
                key={track.num}
                className="bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <span className="inline-block px-2 py-0.5 bg-[#0a0a0b] text-white font-mono text-[10px]">
                    {track.num}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                    {track.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {track.desc}
                  </p>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  CMS READY — UPCOMING
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 11 — OVERSIZED CORPORATE CONTACT CTA
         ===================================================================== */}
      <section id="contact" className="band-obsidian py-20 sm:py-28">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-4 max-w-4xl">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> [ 11 / Start a Project ]
            </span>
            <h2 className="display-headline uppercase text-4xl sm:text-6xl lg:text-7xl text-[var(--text-primary)]">
              Let&apos;s Build What&apos;s{' '}
              <span className="text-[var(--accent-primary)]">Next.</span>
            </h2>
          </div>

          <ContactFormCard compact />
        </div>
      </section>
    </>
  );
};
