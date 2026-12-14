import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Code2, Cpu, Globe, Layers, ShoppingCart } from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { ScrollTrigger, prefersReducedMotion } from '../../lib/gsap';

const STORY_CAPABILITIES = [
  {
    id: 'custom-software',
    title: 'Software Development',
    headline: 'Custom software engineered for long-term clarity.',
    description:
      'We architect and deliver web applications, internal operations platforms, and API-driven systems built with strict TypeScript and clean modular boundaries.',
    points: [
      'Full-stack web & cloud engineering',
      'REST API & third-party ERP integrations',
      'Security-first validation and CI/CD pipelines',
    ],
    workspaceTitle: 'Application Architecture',
    workspaceStatus: 'Type-Safe Core',
    modules: [
      { label: 'Frontend Layer', detail: 'React 19 + TypeScript UI system' },
      { label: 'API Gateway', detail: 'Validated serverless & Node endpoints' },
      { label: 'Data Persistence', detail: 'Relational schemas & audit trails' },
    ],
    icon: Code2,
  },
  {
    id: 'web-ecommerce',
    title: 'Web & E-Commerce',
    headline: 'Fast storefronts and high-reliability digital commerce.',
    description:
      'From corporate websites to multi-vendor marketplaces, we engineer responsive commerce experiences optimized for Core Web Vitals, checkout clarity, and courier integrations.',
    points: [
      'High-speed storefronts and marketplaces',
      'Payment gateway and courier dispatch integrations',
      'Technical SEO and mobile-first UX',
    ],
    workspaceTitle: 'Commerce Operations',
    workspaceStatus: 'Checkout & Logistics',
    modules: [
      { label: 'Storefront Engine', detail: 'Fast catalog browsing & mobile UX' },
      { label: 'Order Verification', detail: 'Structured checkout & COD screening' },
      { label: 'Courier Handoff', detail: 'Automated local carrier integrations' },
    ],
    icon: ShoppingCart,
  },
  {
    id: 'ai-automation',
    title: 'AI & Automation',
    headline: 'Practical AI integrated into real workflows.',
    description:
      'We build domain-grounded conversational assistants, intelligent screening pipelines, and human-in-the-loop automation systems that eliminate manual bottlenecks.',
    points: [
      'Server-side LLM assistants and knowledge routing',
      'Automated operational and document workflows',
      'Human review gates and rate-limited APIs',
    ],
    workspaceTitle: 'AI Workflow Engine',
    workspaceStatus: 'Human-in-the-Loop',
    modules: [
      { label: 'Input Guardrails', detail: 'Schema validation & prompt safety' },
      { label: 'Model Orchestration', detail: 'Server-side Gemini API pipelines' },
      { label: 'Review & Action', detail: 'Verified outputs with human control' },
    ],
    icon: Cpu,
  },
  {
    id: 'saas-development',
    title: 'SaaS Platforms',
    headline: 'Multi-tenant software products built to grow.',
    description:
      'From initial product architecture to multi-tenant workspaces, role-based access control, and subscription workflows, we help teams ship resilient SaaS platforms.',
    points: [
      'Multi-tenant organization isolation',
      'Role-based access control and admin dashboards',
      'Scalable cloud deployment and observability',
    ],
    workspaceTitle: 'Multi-Tenant SaaS Core',
    workspaceStatus: 'Workspace Isolation',
    modules: [
      { label: 'Tenant Workspaces', detail: 'Isolated customer environments' },
      { label: 'Access Control', detail: 'Granular role & permission guards' },
      { label: 'Release Pipeline', detail: 'Zero-downtime staged rollouts' },
    ],
    icon: Layers,
  },
  {
    id: 'digital-business',
    title: 'Digital Business Solutions',
    headline: 'Connected digital infrastructure for modern teams.',
    description:
      'We bring together web presence, cloud hosting, transactional communications, and analytics instrumentation into one dependable technology foundation.',
    points: [
      'Cloud hosting, domain & security headers',
      'Transactional email and customer engagement',
      'Ongoing advisory and technical support',
    ],
    workspaceTitle: 'Digital Infrastructure',
    workspaceStatus: 'Unified Operations',
    modules: [
      { label: 'Edge Delivery', detail: 'Global CDN caching & HTTPS security' },
      { label: 'Communications', detail: 'Verified domain email & notifications' },
      { label: 'Lifecycle Care', detail: 'Continuous updates & performance audits' },
    ],
    icon: Globe,
  },
] as const;

export const StickySolutionsChapter = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollRatio, setScrollRatio] = useState(0);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;
    if (window.innerWidth < 1024) return;

    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setScrollRatio(self.progress);
        const nextIdx = Math.min(
          STORY_CAPABILITIES.length - 1,
          Math.floor(self.progress * STORY_CAPABILITIES.length)
        );
        setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
      },
    });
  });

  const current = STORY_CAPABILITIES[activeIdx];

  return (
    <section
      ref={scope}
      id="solutions-story"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 lg:min-h-[300vh]"
    >
      {/* Sticky Desktop Storytelling Viewport / Normal Flow on Mobile */}
      <div className="lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] flex items-center py-16 sm:py-20 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full space-y-10">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="eyebrow">Technology Solutions</span>
              <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
                One engineering partner across every layer.
              </h2>
            </div>
            <Link
              to="/solutions"
              className="text-sm font-semibold text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5 self-start md:self-auto"
            >
              Explore all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Interactive Selector Pills (Mobile & Desktop Direct Jump) */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Technology capabilities">
            {STORY_CAPABILITIES.map((cap, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all border ${
                    selected
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-sm'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {cap.title}
                </button>
              );
            })}
          </div>

          {/* 2-Column Storytelling Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-5 space-y-5">
              <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                <current.icon className="w-5 h-5" />
              </div>

              <h3 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] leading-tight">
                {current.headline}
              </h3>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {current.description}
              </p>

              <ul className="space-y-2.5 pt-1">
                {current.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-teal)] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 flex items-center gap-4">
                <Link
                  to={`/solutions#${current.id}`}
                  className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                >
                  Learn more <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Persistent Morphing Workspace Canvas */}
            <div className="lg:col-span-7">
              <div className="surface-card rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--border-strong)]">
                <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <current.icon className="w-4 h-4 text-[var(--accent-primary)]" />
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      {current.workspaceTitle}
                    </span>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                    {current.workspaceStatus}
                  </span>
                </div>

                <div className="p-5 sm:p-7 space-y-4 bg-[var(--bg-surface)]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {current.modules.map((mod, mIdx) => (
                      <div
                        key={mod.label}
                        className="rounded-xl p-4 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-1.5 transition-all duration-300"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                            Layer {mIdx + 1}
                          </span>
                          <span className="w-2 h-2 rounded-full bg-[#00b69b]" />
                        </div>
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          {mod.label}
                        </div>
                        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                          {mod.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Scroll Progress Track across the 5 capabilities */}
                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
                    <span className="text-xs text-[var(--text-muted)]">
                      Scroll to step through capabilities
                    </span>
                    <div className="w-36 h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#078ce5] to-[#00b69b] transition-all duration-200"
                        style={{
                          width: `${Math.max(
                            ((activeIdx + 1) / STORY_CAPABILITIES.length) * 100,
                            scrollRatio * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
