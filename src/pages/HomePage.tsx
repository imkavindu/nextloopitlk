import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Layers,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { HeroCanvas } from '../components/HeroCanvas';
import { ContactFormCard } from '../components/ContactFormCard';
import { ProductShowcaseMockup } from '../components/ProductShowcaseMockup';
import { useGsapContext, useRevealOnScroll } from '../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../lib/gsap';
import {
  CAPABILITY_GROUPS,
  CASE_STUDIES,
  COMPANY_INFO,
  INSIGHT_CATEGORIES,
  PRODUCTS,
  SOLUTIONS,
} from '../data/corporate';

export const HomePage = () => {
  const heroScope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    const tl = gsap.timeline({ defaults: { ease: EASE.expo } });
    tl.from(el.querySelectorAll('[data-hero-stagger]'), {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      clearProps: 'transform,opacity',
    });

    // Controlled scroll-linked drift on the hero ambient studio glow (no scroll hijacking)
    const glow = el.querySelector('[data-hero-glow]');
    if (glow) {
      gsap.to(glow, {
        yPercent: 20,
        opacity: 0.12,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }
  });

  const companyScope = useRevealOnScroll<HTMLElement>({ y: 24, stagger: 0.07 });
  const solutionsScope = useRevealOnScroll<HTMLElement>({ y: 26, stagger: 0.06 });
  const productsScope = useRevealOnScroll<HTMLElement>({ y: 26, stagger: 0.08 });
  const caseScope = useRevealOnScroll<HTMLElement>({ y: 26, stagger: 0.08 });
  const capScope = useRevealOnScroll<HTMLElement>({ y: 22, stagger: 0.06 });
  const ecosystemScope = useRevealOnScroll<HTMLElement>({ y: 26, stagger: 0.08 });

  const ecosystemProducts = PRODUCTS.filter((p) => p.featuredOnHome);
  const studioProduct = PRODUCTS.find((p) => p.slug === 'nextloop-studio');
  const toolsProduct = PRODUCTS.find((p) => p.slug === 'nextloop-tools');

  return (
    <>
      <SEOHead
        title="NextLoop IT (Pvt) Ltd | Engineering the Next Digital Era"
        description="NextLoop IT (Pvt) Ltd builds intelligent software, scalable digital platforms, SaaS products, and AI-powered solutions that help businesses move forward."
        path="/"
      />

      {/* Chapter 1: Cinematic 3D Corporate Hero */}
      <section
        ref={heroScope}
        className="relative pt-24 pb-16 sm:pt-30 sm:pb-20 lg:pt-32 lg:pb-24 overflow-hidden"
      >
        <div
          data-hero-glow
          aria-hidden
          className="pointer-events-none absolute -top-24 right-0 w-[480px] h-[480px] rounded-full blur-[130px] opacity-25 bg-gradient-to-br from-[#2563eb] to-[#7c3aed]"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span data-hero-stagger className="eyebrow">
                <span className="w-5 h-px bg-[var(--accent-primary)]" />
                {COMPANY_INFO.legalName} • {COMPANY_INFO.country}
              </span>

              <h1
                data-hero-stagger
                className="text-3xl sm:text-5xl lg:text-[3.75rem] font-display font-bold tracking-tight leading-[1.08] text-[var(--text-primary)]"
              >
                Engineering the{' '}
                <span className="text-accent-gradient">Next Digital Era.</span>
              </h1>

              <p
                data-hero-stagger
                className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed"
              >
                We build intelligent software, scalable digital platforms, and AI-powered solutions
                that help businesses move forward.
              </p>

              <div
                data-hero-stagger
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1"
              >
                <Link
                  to="/contact"
                  className="btn-primary px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2"
                >
                  Schedule a Consultation <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/products"
                  className="btn-secondary px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2"
                >
                  Explore Product Ecosystem
                </Link>
              </div>

              <div
                data-hero-stagger
                className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                    Core Focus
                  </span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    Software, SaaS &amp; AI
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                    Architecture
                  </span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    Security &amp; Scale First
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] block">
                    Engagement
                  </span>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    Long-Term Partnerships
                  </span>
                </div>
              </div>
            </div>

            {/* Borderless floating 3D metallic centerpiece */}
            <div className="lg:col-span-5 relative">
              <HeroCanvas />
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 2: Company Introduction */}
      <section ref={companyScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div data-reveal className="lg:col-span-5 space-y-4">
              <span className="eyebrow">01 / Company Identity</span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
                A Technology Company Built Around Product Craft &amp; Engineering Rigor
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p data-reveal className="text-base text-[var(--text-secondary)] leading-relaxed">
                {COMPANY_INFO.legalName} is a Sri Lanka-based private limited technology company
                specializing in custom software engineering, modern web and e-commerce platforms,
                AI-assisted business automation, and multi-tenant SaaS products.
              </p>
              <p data-reveal className="text-base text-[var(--text-muted)] leading-relaxed">
                Alongside client engineering engagements, we design and operate our own software
                products — bringing real-world production discipline, clean architecture, and
                transparent collaboration to every system we deliver.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    title: 'Architecture-First',
                    desc: 'Clean, maintainable systems engineered beyond short-term prototypes.',
                  },
                  {
                    title: 'Product Mindset',
                    desc: 'Built by engineers who ship and maintain live SaaS platforms.',
                  },
                  {
                    title: 'Transparent Delivery',
                    desc: 'Clear milestones, security hygiene, and direct engineering communication.',
                  },
                ].map((pillar) => (
                  <div key={pillar.title} data-reveal className="surface-card rounded-xl p-4">
                    <h3 className="text-sm font-display font-semibold text-[var(--text-primary)] mb-1.5">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>
              <div data-reveal>
                <Link
                  to="/company"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Learn more about NextLoop IT <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 3: Technology Solutions (Bento Grid) */}
      <section ref={solutionsScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="eyebrow">02 / Technology Solutions</span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
                End-to-End Engineering Capabilities
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                Six focused practice areas designed to take organizations from architectural
                planning through reliable production scale.
              </p>
            </div>
            <Link
              to="/solutions"
              className="btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto"
            >
              View All Solutions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SOLUTIONS.map((sol) => (
              <div
                key={sol.id}
                data-reveal
                className="surface-card surface-card-hover rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center mb-5">
                    <sol.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-[var(--text-primary)] mb-2.5">
                    {sol.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{sol.summary}</p>
                </div>

                <Link
                  to={`/solutions#${sol.id}`}
                  className="text-xs font-semibold text-[var(--accent-primary)] inline-flex items-center gap-1 hover:underline"
                >
                  Explore practice <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 4: Product Ecosystem (with Interactive UI Mockups) */}
      <section ref={productsScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="eyebrow">03 / Product Ecosystem</span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
                Platforms Engineered by NextLoop IT
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                Live production software paired with upcoming platforms in active development.
              </p>
            </div>
            <Link
              to="/products"
              className="btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto"
            >
              All Products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ecosystemProducts.map((product) => (
              <div
                key={product.slug}
                data-reveal
                className="group surface-card surface-card-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {product.category}
                    </span>
                    <span
                      className={`text-[11px] font-mono font-semibold uppercase px-2.5 py-0.5 rounded-md ${
                        product.status === 'live'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]'
                      }`}
                    >
                      {product.statusLabel}
                    </span>
                  </div>

                  <ProductShowcaseMockup slug={product.slug} />

                  <div>
                    <h3 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)] mb-1.5">
                      {product.name}
                    </h3>
                    <p className="text-sm font-medium text-[var(--accent-primary)] mb-2.5">
                      {product.tagline}
                    </p>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                      {product.summary}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[var(--border-subtle)]">
                  <Link
                    to={`/products/${product.slug}`}
                    className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    Product Overview <ArrowRight className="w-4 h-4" />
                  </Link>
                  {product.status === 'live' && product.externalUrl && (
                    <a
                      href={product.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 transition-colors"
                    >
                      Visit Live Platform <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 5: Featured Case Studies */}
      <section ref={caseScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="eyebrow">04 / Featured Case Studies</span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
                Verified Production Systems
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                Real-world commerce marketplaces, multi-tenant SaaS systems, and connected hardware
                platforms engineered for operational reliability.
              </p>
            </div>
            <Link
              to="/case-studies"
              className="btn-secondary px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 self-start md:self-auto"
            >
              View Case Studies <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {CASE_STUDIES.map((cs) => (
              <div
                key={cs.slug}
                data-reveal
                className="surface-card surface-card-hover rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                    {cs.category}
                  </span>
                  <h3 className="text-xl font-display font-bold text-[var(--text-primary)] mt-2 mb-3">
                    {cs.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                    {cs.summary}
                  </p>
                  <ul className="space-y-1.5">
                    {cs.deliverables.map((d) => (
                      <li
                        key={d}
                        className="text-xs text-[var(--text-muted)] flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <Link
                    to={`/case-studies#${cs.slug}`}
                    className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Read Technical Brief <ArrowRight className="w-4 h-4" />
                  </Link>
                  {cs.liveUrl && (
                    <a
                      href={cs.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                    >
                      Live Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 6: Technology & Development Capabilities */}
      <section ref={capScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="eyebrow">05 / Engineering Capabilities</span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
              Modern Foundations for Resilient Systems
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITY_GROUPS.map((group) => (
              <div
                key={group.title}
                data-reveal
                className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <h3 className="text-base font-display font-bold text-[var(--text-primary)] mb-2">
                    {group.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {group.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[var(--border-subtle)]">
                  {group.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapters 7 & 8: NextLoop Studio Showcase & NextLoop Tools Preview */}
      <section ref={ecosystemScope} className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl space-y-3 mb-10">
            <span className="eyebrow">06 / Upcoming Platforms</span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
              Next-Generation Platforms in Development
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)]">
              Independent software platforms currently in architecture and engineering by NextLoop
              IT. These products are not yet publicly launched.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {studioProduct && (
              <div
                data-reveal
                className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[var(--accent-secondary)]">
                      <Sparkles className="w-4 h-4" /> NextLoop Studio
                    </span>
                    <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded-md bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
                      Upcoming • {studioProduct.plannedDomain}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
                    AI-Powered Business &amp; Marketing SaaS Platform
                  </h3>

                  <ProductShowcaseMockup slug="nextloop-studio" />

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {studioProduct.overview}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {studioProduct.capabilities.map((cap) => (
                      <li
                        key={cap}
                        className="text-xs text-[var(--text-muted)] flex items-start gap-2"
                      >
                        <Layers className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-4">
                  <Link
                    to="/products/nextloop-studio"
                    className="btn-secondary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    Platform Roadmap <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Request Early Updates
                  </Link>
                </div>
              </div>
            )}

            {toolsProduct && (
              <div
                data-reveal
                className="lg:col-span-5 surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                      <Wrench className="w-4 h-4" /> NextLoop Tools
                    </span>
                    <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      Upcoming • {toolsProduct.plannedDomain}
                    </span>
                  </div>

                  <h3 className="text-2xl font-display font-bold text-[var(--text-primary)]">
                    Free Online Tools Platform
                  </h3>

                  <ProductShowcaseMockup slug="nextloop-tools" />

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {toolsProduct.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <Link
                    to="/tools"
                    className="text-sm font-semibold text-[var(--accent-primary)] inline-flex items-center gap-1.5 hover:underline"
                  >
                    Explore Tools Directory Preview <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Chapter 9: NextLoop Insights Preview */}
      <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="surface-card rounded-2xl p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="eyebrow">
                <BookOpen className="w-3.5 h-3.5" /> 07 / NextLoop Insights
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
                Engineering Articles, Architecture Notes &amp; Verified Tech Briefings
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                NextLoop Insights is our upcoming technology publication covering software
                architecture, AI engineering, SaaS design, and human-reviewed technology news. The
                editorial platform and CMS are scheduled for an upcoming phase.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {INSIGHT_CATEGORIES.filter((c) => c !== 'All Topics').map((cat) => (
                  <span
                    key={cat}
                    className="text-xs font-mono px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-center gap-3">
              <Link
                to="/insights"
                className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                Visit NextLoop Insights <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-xs text-[var(--text-muted)] text-center lg:text-right">
                Editorial publishing pipeline in preparation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 10: Corporate Contact CTA */}
      <section id="contact" className="py-16 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ContactFormCard compact />
        </div>
      </section>
    </>
  );
};
