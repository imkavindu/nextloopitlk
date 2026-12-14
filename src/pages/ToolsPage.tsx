import { Link } from 'react-router-dom';
import { ArrowRight, Wrench } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { InteractiveSurface } from '../components/InteractiveSurface';
import { UPCOMING_TOOL_CATEGORIES } from '../data/corporate';

export const ToolsPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Free Tools Directory — NextLoop Tools Preview"
        description="Preview of NextLoop Tools (tools.nextloopit.com), an upcoming free online tools platform by NextLoop IT (Pvt) Ltd."
        path="/tools"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
        <header className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">NextLoop Tools</span>
            <span className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded bg-[var(--accent-violet-soft)] text-[var(--accent-secondary)]">
              Upcoming Platform • tools.nextloopit.com
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Free Online Tools Directory
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            NextLoop Tools is an independent free utility platform being prepared by NextLoop IT at{' '}
            <span className="font-mono text-[var(--accent-primary)]">tools.nextloopit.com</span>.
            The standalone platform is currently in development and has not yet been publicly
            launched.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {UPCOMING_TOOL_CATEGORIES.map((cat) => (
            <InteractiveSurface
              key={cat.title}
              tilt={1.6}
              scale={1.004}
              accent="teal"
              className="surface-card rounded-2xl p-6 sm:p-7 space-y-4"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                {cat.title}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{cat.description}</p>
              <span className="inline-block text-[11px] font-mono text-[var(--accent-secondary)] pt-2">
                {cat.status}
              </span>
            </InteractiveSurface>
          ))}
        </section>

        <section className="surface-card rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
              Have a Utility Suggestion or Custom Tooling Need?
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Share your workflow requirements with our engineering team.
            </p>
          </div>
          <Link
            to="/contact"
            className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            Contact NextLoop IT <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>
    </div>
  );
};
