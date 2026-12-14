import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useGsapContext } from '../../hooks/useGsap';
import { gsap, EASE, prefersReducedMotion } from '../../lib/gsap';

export const HeroWorkspace = () => {
  const floatLeftRef = useRef<HTMLDivElement>(null);
  const floatRightRef = useRef<HTMLDivElement>(null);

  const scope = useGsapContext<HTMLElement>((_ctx, el) => {
    if (prefersReducedMotion()) return;

    // Crisp entrance sequence
    const tl = gsap.timeline({ defaults: { ease: EASE.expo } });
    tl.from(el.querySelectorAll('[data-hero-in]'), {
      y: 24,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      clearProps: 'transform,opacity',
    });

    // Hero-to-Solutions scroll-linked workspace transformation (reversible)
    const stage = el.querySelector('[data-hero-workspace]');
    if (stage) {
      gsap.fromTo(
        stage,
        { scale: 0.96, y: 0 },
        {
          scale: 1.02,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }

    const leftCard = el.querySelector('[data-hero-float-left]');
    const rightCard = el.querySelector('[data-hero-float-right]');
    if (leftCard) {
      gsap.to(leftCard, {
        y: -36,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.8 },
      });
    }
    if (rightCard) {
      gsap.to(rightCard, {
        y: -52,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.8 },
      });
    }
  });

  // Subtle pointer depth on desktop floating workspace cards (no React re-renders)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      if (floatLeftRef.current) {
        floatLeftRef.current.style.transform = `translate3d(${nx * -0.7}px, ${ny * -0.7}px, 0)`;
      }
      if (floatRightRef.current) {
        floatRightRef.current.style.transform = `translate3d(${nx * 0.9}px, ${ny * 0.8}px, 0)`;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section
      ref={scope}
      className="relative pt-28 pb-16 sm:pt-34 sm:pb-24 lg:pt-36 lg:pb-28 overflow-hidden"
    >
      {/* Subtle ambient brand glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full blur-[130px] opacity-20"
        style={{ background: 'radial-gradient(circle, #078ce5 0%, #00b69b 65%, transparent 100%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Centered Editorial Hero Copy */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div data-hero-in className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full bg-[#00b69b]" />
            NextLoop IT (Pvt) Ltd — Custom Software, SaaS &amp; AI Engineering
          </div>

          <h1
            data-hero-in
            className="text-4xl sm:text-5xl lg:text-[4rem] font-display font-bold tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)]"
          >
            Technology that{' '}
            <span className="brand-gradient-text">moves business</span> forward.
          </h1>

          <p
            data-hero-in
            className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed"
          >
            We design and build intelligent software, digital platforms, and AI-powered solutions
            for modern businesses.
          </p>

          <div
            data-hero-in
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-2"
          >
            <Link
              to="/contact"
              className="btn-primary px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2"
            >
              Start a Project <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#solutions-story"
              className="btn-secondary px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2"
            >
              Explore Capabilities
            </a>
          </div>
        </div>

        {/* Central Software Workspace Composition */}
        <div data-hero-in className="relative mt-14 sm:mt-16 max-w-5xl mx-auto">
          {/* Floating Left Module (Desktop) */}
          <div
            data-hero-float-left
            className="hidden lg:block absolute -left-8 top-14 z-20 w-56"
          >
            <div
              ref={floatLeftRef}
              className="surface-card rounded-2xl p-4 space-y-2.5 transition-transform duration-150 will-change-transform"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00b69b]" /> Security Layer
                </span>
                <span className="w-2 h-2 rounded-full bg-[#00b69b]" />
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                Server-side validation, rate limiting, and clean API boundaries across every build.
              </p>
            </div>
          </div>

          {/* Floating Right Module (Desktop) */}
          <div
            data-hero-float-right
            className="hidden lg:block absolute -right-8 bottom-12 z-20 w-60"
          >
            <div
              ref={floatRightRef}
              className="surface-card rounded-2xl p-4 space-y-2.5 transition-transform duration-150 will-change-transform"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#078ce5]" /> AI Automation
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                Structured LLM workflows with human-in-the-loop review and reliable fallbacks.
              </p>
            </div>
          </div>

          {/* Main Layered Workspace Frame */}
          <div
            data-hero-workspace
            className="surface-card rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--border-strong)]"
            style={{ boxShadow: 'var(--shadow-elevated)' }}
          >
            {/* App Chrome Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" />
                <span className="ml-2 text-xs font-medium text-[var(--text-muted)] hidden sm:inline">
                  NextLoop Engineering Workspace
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--accent-teal)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00b69b]" />
                <span>Connected Architecture Preview</span>
              </div>
            </div>

            {/* Workspace Body */}
            <div className="p-5 sm:p-8 bg-[var(--bg-surface)] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Left Module List */}
              <div className="md:col-span-4 space-y-2.5">
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-3">
                  Core Engineering Systems
                </div>
                {[
                  { icon: Code2, label: 'Custom Web & SaaS', active: true },
                  { icon: Globe, label: 'E-Commerce Platforms', active: false },
                  { icon: Cpu, label: 'AI & Automation', active: false },
                  { icon: Database, label: 'Cloud & API Infrastructure', active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium border ${
                      item.active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]/40 text-[var(--text-primary)]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <item.icon
                      className={`w-4 h-4 shrink-0 ${
                        item.active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>

              {/* Right Connected Architecture Diagram */}
              <div className="md:col-span-8 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display font-semibold text-base text-[var(--text-primary)]">
                      Unified Digital Platform Pipeline
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Illustrative architecture connecting customer touchpoints, APIs, and AI
                    </p>
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                    Production Architecture
                  </span>
                </div>

                {/* Connected System Nodes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 relative">
                  {[
                    {
                      title: 'Client Experience',
                      desc: 'Responsive React & TypeScript interfaces',
                      icon: Layers,
                      accent: '#078ce5',
                    },
                    {
                      title: 'API & Data Core',
                      desc: 'Validated serverless & multi-tenant backends',
                      icon: Database,
                      accent: '#00b69b',
                    },
                    {
                      title: 'AI & Integrations',
                      desc: 'Assistants, courier APIs & workflow engines',
                      icon: Cpu,
                      accent: '#078ce5',
                    },
                  ].map((node) => (
                    <div
                      key={node.title}
                      className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-2"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${node.accent}1f`, color: node.accent }}
                      >
                        <node.icon className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {node.title}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {node.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Connected SVG Data Flow Line */}
                <div className="pt-1">
                  <svg viewBox="0 0 600 28" className="w-full h-7" aria-hidden>
                    <defs>
                      <linearGradient id="nl-flow" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#078ce5" />
                        <stop offset="100%" stopColor="#00b69b" />
                      </linearGradient>
                    </defs>
                    <line
                      x1="20"
                      y1="14"
                      x2="580"
                      y2="14"
                      stroke="url(#nl-flow)"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      strokeOpacity="0.65"
                    />
                    <circle cx="95" cy="14" r="5" fill="#078ce5" />
                    <circle cx="300" cy="14" r="5" fill="#00b69b" />
                    <circle cx="505" cy="14" r="5" fill="#078ce5" />
                  </svg>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00b69b]" />
                      Type-safe engineering
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#078ce5]" />
                      Dark &amp; light theme ready
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00b69b]" />
                      Zero WebGL dependency
                    </span>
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
