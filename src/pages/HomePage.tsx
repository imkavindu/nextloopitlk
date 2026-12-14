import { Suspense, lazy } from 'react';
import { SEOHead } from '../components/SEOHead';
import { ConceptCHero } from '../components/home/ConceptCHero';
import { CompanyIntroSection } from '../components/home/CompanyIntroSection';
import { SolutionsStorySection } from '../components/home/SolutionsStorySection';

const ProductEcosystemSection = lazy(() =>
  import('../components/home/ProductEcosystemSection').then((m) => ({
    default: m.ProductEcosystemSection,
  }))
);
const SelectedWorkSection = lazy(() =>
  import('../components/home/SelectedWorkSection').then((m) => ({
    default: m.SelectedWorkSection,
  }))
);
const DevelopmentProcessSection = lazy(() =>
  import('../components/home/DevelopmentProcessSection').then((m) => ({
    default: m.DevelopmentProcessSection,
  }))
);
const UpcomingEcosystemSection = lazy(() =>
  import('../components/home/UpcomingEcosystemSection').then((m) => ({
    default: m.UpcomingEcosystemSection,
  }))
);
const InsightsPreviewSection = lazy(() =>
  import('../components/home/InsightsPreviewSection').then((m) => ({
    default: m.InsightsPreviewSection,
  }))
);
const ContactFormCard = lazy(() =>
  import('../components/ContactFormCard').then((m) => ({ default: m.ContactFormCard }))
);

export const HomePage = () => {
  return (
    <>
      <SEOHead
        title="NextLoop IT (Pvt) Ltd | Quietly Engineered Software for Ambitious Teams"
        description="NextLoop IT (Pvt) Ltd partners with businesses to build custom software, scalable web and e-commerce platforms, SaaS products, and practical AI systems."
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'NextLoop IT (Pvt) Ltd',
          url: 'https://www.nextloopit.com/',
          publisher: { '@type': 'Organization', name: 'NextLoop IT (Pvt) Ltd' },
        }}
      />

      {/* Chapter 1: Minimal Architectural Hero + Continuity Loop */}
      <ConceptCHero />

      {/* Chapter 2: Editorial Company Introduction */}
      <CompanyIntroSection />

      {/* Chapter 3: Sticky Solutions Storytelling */}
      <SolutionsStorySection />

      <Suspense fallback={null}>
        {/* Chapter 4: Product Ecosystem with Real Live Product Screenshots */}
        <ProductEcosystemSection />

        {/* Chapter 5: Selected Work Editorial Showcase */}
        <SelectedWorkSection />

        {/* Chapter 6: Connected Development Process */}
        <DevelopmentProcessSection />

        {/* Chapter 7: Upcoming Ecosystem (NextLoop Studio & NextLoop Tools) */}
        <UpcomingEcosystemSection />

        {/* Chapter 8: NextLoop Insights Publication Preview */}
        <InsightsPreviewSection />

        {/* Chapter 9: Corporate Contact */}
        <section
          id="contact"
          className="bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] py-24 sm:py-32"
        >
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-editorial font-semibold text-3xl sm:text-4xl lg:text-[3rem] leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]">
                Ready to build your next platform?
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                Reach out to discuss custom software, e-commerce engineering, SaaS architecture, or AI
                automation.
              </p>
            </div>
            <ContactFormCard compact />
          </div>
        </section>
      </Suspense>
    </>
  );
};
