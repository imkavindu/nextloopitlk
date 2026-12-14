import { SEOHead } from '../components/SEOHead';
import { HeroWorkspace } from '../components/home/HeroWorkspace';
import { StickySolutionsChapter } from '../components/home/StickySolutionsChapter';
import { StickyProductShowcase } from '../components/home/StickyProductShowcase';
import { ContactFormCard } from '../components/ContactFormCard';

/**
 * Step 7 Design Approval Checkpoint Homepage:
 * 1. Original NextLoopIT logo & clean floating navigation (in App shell)
 * 2. Semantic Dark (#06182F) & Light (#F5F8FC) theme system
 * 3. Software-workspace Hero (zero WebGL / no decorative 3D orb)
 * 4. Hero-to-Solutions scroll-driven sticky storytelling chapter
 * 5. Complete Sticky Product Ecosystem storytelling showcase
 * 6. Preserved hardened Contact CTA & semantic Footer
 */
export const HomePage = () => {
  return (
    <>
      <SEOHead
        title="NextLoop IT (Pvt) Ltd | Technology That Moves Business Forward"
        description="NextLoop IT (Pvt) Ltd designs and builds intelligent software, digital platforms, and AI-powered solutions for modern businesses."
        path="/"
      />

      <HeroWorkspace />
      <StickySolutionsChapter />
      <StickyProductShowcase />

      <section id="contact" className="py-20 sm:py-24 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="eyebrow">Start a Conversation</span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]">
              Ready to build your next platform?
            </h2>
          </div>
          <ContactFormCard compact />
        </div>
      </section>
    </>
  );
};
