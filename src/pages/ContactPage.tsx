import { SEOHead } from '../components/SEOHead';
import { ContactFormCard } from '../components/ContactFormCard';
import { COMPANY_INFO } from '../data/corporate';

export const ContactPage = () => {
  return (
    <div className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <SEOHead
        title="Contact & Consultation"
        description="Contact NextLoop IT (Pvt) Ltd to discuss custom software development, e-commerce platforms, SaaS architecture, AI automation, or product partnerships."
        path="/contact"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <header className="max-w-3xl space-y-4">
          <span className="eyebrow">Contact {COMPANY_INFO.legalName}</span>
          <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-[var(--text-primary)]">
            Schedule a Technical Consultation
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            Tell us about your software initiative, digital platform, or AI automation goals. Our
            team will review your requirements and respond directly.
          </p>
        </header>

        <ContactFormCard />
      </div>
    </div>
  );
};
