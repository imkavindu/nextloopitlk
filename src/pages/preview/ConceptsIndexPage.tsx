import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { ConceptNav } from '../../components/concepts/ConceptNav';

const CONCEPTS = [
  {
    id: 'A',
    title: 'Editorial Corporate',
    description:
      'Asymmetric Swiss editorial composition pairing restrained typography with original studio photography and an overlapping craft inset.',
    to: '/preview/concept-a',
  },
  {
    id: 'B',
    title: 'Immersive Architectural Story',
    description:
      'Full-bleed theme-matched studio photography with lower-left typography that frames inward on scroll as the next chapter rises over it.',
    to: '/preview/concept-b',
  },
  {
    id: 'C',
    title: 'Minimal Typographic & Line-Form',
    description:
      'Gallery-grade whitespace, bold solid sentence-case typography, and a scroll-choreographed Continuity Loop architectural vector diagram.',
    to: '/preview/concept-c',
  },
] as const;

export const ConceptsIndexPage = () => {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SEOHead
        title="Hero Design Concepts | NextLoop IT"
        description="Preview directory for NextLoop IT corporate hero design concepts A, B, and C."
        path="/preview/concepts"
      />
      <ConceptNav variant="minimal" />

      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-32 pb-24 space-y-12">
        <div className="space-y-3 max-w-2xl">
          <h1 className="font-editorial font-semibold text-3xl sm:text-5xl tracking-[-0.03em] text-[var(--text-primary)]">
            NextLoop IT Hero Concepts
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Three distinct creative directions built with the original NextLoopIT logo, semantic
            deep-navy dark and light themes, and tailored hero-to-section scroll choreography.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {CONCEPTS.map((c) => (
            <div
              key={c.id}
              className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-xs font-semibold text-[#078CE5]">Concept {c.id}</span>
                <h2 className="font-editorial font-semibold text-2xl text-[var(--text-primary)]">
                  {c.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {c.description}
                </p>
              </div>
              <Link
                to={c.to}
                className="btn-primary px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center shrink-0"
              >
                Open Concept {c.id} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
