import { Bot, Calendar, Globe, Layers, ShieldCheck, Sparkles, Truck, Wrench } from 'lucide-react';

interface ProductShowcaseMockupProps {
  slug: string;
}

/**
 * Architectural browser & device UI mockups tailored to each verified product's
 * real functional domain. Intentionally avoids fabricated revenue, user counts,
 * or misleading fake screenshots.
 */
export const ProductShowcaseMockup = ({ slug }: ProductShowcaseMockupProps) => {
  if (slug === 'omnidesk') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
          </div>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">omnidesksl.vercel.app</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> COD Risk &amp; Dispatch Pipeline
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500">
              LIVE ENGINE
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['Trans Express', 'Koombiyo', 'Domex'].map((carrier) => (
              <div
                key={carrier}
                className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center"
              >
                <Truck className="w-3.5 h-3.5 text-[var(--accent-primary)] mx-auto mb-1" />
                <span className="text-[10px] font-medium text-[var(--text-secondary)] block truncate">
                  {carrier}
                </span>
              </div>
            ))}
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
            <span className="text-[var(--text-muted)]">ML Phone Screening + Stock Sync</span>
            <span className="font-mono text-[var(--accent-primary)]">1-Click Ready</span>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'salonsync') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
            <span className="w-2 h-2 rounded-full bg-slate-500/40" />
          </div>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">salonsync-three.vercel.app</span>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> Multi-Tenant Booking Grid
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              CALENDAR SYNC
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { slot: 'Stylist Queue', note: 'Live dispatch' },
              { slot: 'SMS Reminders', note: 'Automated alerts' },
            ].map((item) => (
              <div
                key={item.slot}
                className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
              >
                <span className="text-[11px] font-semibold text-[var(--text-primary)] block">
                  {item.slot}
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">{item.note}</span>
              </div>
            ))}
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed]" />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'xeviocard') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <span className="text-[10px] font-mono text-[var(--text-muted)]">NFC HARDWARE + PROFILE</span>
          <span className="text-[10px] font-mono text-[var(--accent-primary)]">xeviocard.com</span>
        </div>
        <div className="p-4 flex items-center gap-3">
          <div className="w-28 h-18 rounded-xl bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#1e1b4b] border border-white/15 p-2.5 flex flex-col justify-between shrink-0 text-white shadow-md">
            <span className="text-[9px] font-mono tracking-[0.16em] text-blue-300">XEVIOCARD</span>
            <span className="text-[9px] text-slate-300">Tap • NFC Ready</span>
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="h-2.5 w-3/4 rounded bg-[var(--bg-elevated)]" />
            <div className="h-2 w-1/2 rounded bg-[var(--bg-elevated)]" />
            <div className="pt-1 flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
              <Globe className="w-3 h-3 text-[var(--accent-primary)] shrink-0" />
              <span className="truncate">Custom digital profile &amp; storefront</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'chatloop') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <span className="text-[10px] font-mono text-[var(--text-muted)]">CONVERSATIONAL AI SUITE</span>
          <span className="text-[10px] font-mono text-[var(--accent-secondary)]">IN DEVELOPMENT</span>
        </div>
        <div className="p-4 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {['WhatsApp', 'Messenger', 'Web Chat'].map((ch) => (
              <span
                key={ch}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <Bot className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
            <span className="truncate">Unified AI routing + human handoff architecture</span>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'nextloop-studio') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner">
        <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
            <span className="text-[11px] font-mono text-[var(--text-primary)]">studio.nextloopit.com</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
            UPCOMING SAAS
          </span>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { title: 'AI Campaign Ops', desc: 'Structured workflow pipelines' },
            { title: 'Brand Intelligence', desc: 'Unified voice & assets' },
            { title: 'Growth Automation', desc: 'Analytics & scheduling' },
          ].map((m) => (
            <div
              key={m.title}
              className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
            >
              <span className="text-xs font-semibold text-[var(--text-primary)] block">{m.title}</span>
              <span className="text-[11px] text-[var(--text-muted)] mt-0.5 block">{m.desc}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'nextloop-tools') {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner">
        <div className="px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[var(--text-primary)] inline-flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> tools.nextloopit.com
          </span>
          <span className="text-[10px] font-mono text-[var(--accent-primary)]">PLANNED</span>
        </div>
        <div className="p-3.5 grid grid-cols-2 gap-2">
          {['JSON & Schema', 'SEO Meta Check', 'Header Inspector', 'Ops Calculators'].map((t) => (
            <div
              key={t}
              className="px-2.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-secondary)]"
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default / shopx-lk architectural preview
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden shadow-inner">
      <div className="px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
        <span className="text-[10px] font-mono text-[var(--text-muted)]">MARKETPLACE ARCHITECTURE</span>
        <span className="text-[10px] font-mono text-emerald-500">LIVE</span>
      </div>
      <div className="p-4 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
        <Layers className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
        <span>High-concurrency e-commerce storefront &amp; checkout optimization</span>
      </div>
    </div>
  );
};
