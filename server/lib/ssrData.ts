export interface StaticRouteSeo {
  path: string;
  canonicalPath: string;
  title: string;
  description: string;
  ogImage?: string;
  h1: string;
  eyebrow: string;
  lead: string;
  sections: Array<{ heading: string; body: string; links?: Array<{ label: string; href: string }> }>;
  jsonLd?: Array<Record<string, unknown>>;
}

export const SITE_ORIGIN = 'https://www.nextloopit.com';

export const ORGANIZATION_JSON_LD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'NextLoop IT (Pvt) Ltd',
  alternateName: 'NextLoop IT',
  url: `${SITE_ORIGIN}/`,
  logo: `${SITE_ORIGIN}/favicon.svg`,
  foundingDate: '2026-04-06',
  email: 'hello@nextloopit.com',
  telephone: '+94788920777',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'LK',
  },
  sameAs: [
    'https://web.facebook.com/nextloopit',
    'https://x.com/NextloopIT',
    'https://www.linkedin.com/company/nextloopit/',
  ],
};

export const WEBSITE_JSON_LD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'NextLoop IT (Pvt) Ltd',
  url: `${SITE_ORIGIN}/`,
  publisher: {
    '@type': 'Organization',
    name: 'NextLoop IT (Pvt) Ltd',
  },
};

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_ORIGIN}${item.path === '/' ? '/' : item.path}`,
    })),
  };
}

const STATIC_ROUTES: StaticRouteSeo[] = [
  {
    path: '/',
    canonicalPath: '/',
    title: 'NextLoop IT (Pvt) Ltd | Quietly Engineered Software for Ambitious Teams',
    description:
      'NextLoop IT (Pvt) Ltd partners with businesses to build custom software, scalable web and e-commerce platforms, SaaS products, and practical AI systems.',
    h1: 'Quietly engineered software for ambitious teams.',
    eyebrow: 'NextLoop IT (Pvt) Ltd · Technology Engineering Company',
    lead: 'We design and engineer custom software, scalable web and e-commerce platforms, SaaS products, and practical AI automation systems built for long-term operational reliability.',
    sections: [
      {
        heading: 'Core Technology Solutions',
        body: 'Custom Software Development, Web & E-Commerce Engineering, AI Solutions & Automation, SaaS Product Development, Digital Business Solutions, and Technology Consulting.',
        links: [
          { label: 'Explore Solutions', href: '/solutions' },
          { label: 'About NextLoop IT', href: '/company' },
        ],
      },
      {
        heading: 'Product Ecosystem & Upcoming Platforms',
        body: 'Explore published client platforms alongside upcoming NextLoop Studio (studio.nextloopit.com) and NextLoop Tools (tools.nextloopit.com).',
        links: [
          { label: 'View Platforms', href: '/products' },
          { label: 'NextLoop Insights', href: '/insights' },
          { label: 'Contact Engineering', href: '/contact' },
        ],
      },
    ],
    jsonLd: [WEBSITE_JSON_LD],
  },
  {
    path: '/company',
    canonicalPath: '/company',
    title: 'About Company | NextLoop IT (Pvt) Ltd',
    description:
      'Learn about NextLoop IT (Pvt) Ltd — a private limited software engineering and AI technology company founded in Sri Lanka.',
    h1: 'Engineering clarity, architectural rigor, and durable digital systems.',
    eyebrow: 'About NextLoop IT (Pvt) Ltd',
    lead: 'NextLoop IT (Pvt) Ltd is a Sri Lanka-based private limited technology company specializing in custom software, web platforms, SaaS engineering, and AI automation.',
    sections: [
      {
        heading: 'Engineering Principles',
        body: 'Founded April 6, 2026, NextLoop IT builds maintainable systems with server-side security, clean data architecture, and long-term partnership.',
        links: [
          { label: 'Our Solutions', href: '/solutions' },
          { label: 'Start a Project', href: '/contact' },
        ],
      },
    ],
  },
  {
    path: '/solutions',
    canonicalPath: '/solutions',
    title: 'Solutions & Services | NextLoop IT (Pvt) Ltd',
    description:
      'Custom software development, web & e-commerce engineering, AI solutions & automation, SaaS product development, digital business solutions, and technology consulting.',
    h1: 'Technology Solutions Built for Production Reliability',
    eyebrow: 'Solutions & Services',
    lead: 'End-to-end architecture and software delivery across custom web applications, e-commerce platforms, practical AI workflows, and multi-tenant SaaS products.',
    sections: [
      {
        heading: 'Capabilities',
        body: 'Custom Software Development, Web & E-Commerce Development, AI Solutions & Automation, SaaS Product Development, Digital Business Solutions, and Technology Consulting.',
        links: [
          { label: 'Request Consultation', href: '/contact' },
          { label: 'Selected Work', href: '/case-studies' },
        ],
      },
    ],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        provider: {
          '@type': 'Organization',
          name: 'NextLoop IT (Pvt) Ltd',
          url: `${SITE_ORIGIN}/`,
        },
        serviceType: 'Custom Software, Web, E-Commerce, SaaS & AI Engineering',
        areaServed: 'Worldwide',
      },
    ],
  },
  {
    path: '/products',
    canonicalPath: '/products',
    title: 'Products & Ecosystem | NextLoop IT (Pvt) Ltd',
    description:
      'Explore NextLoop IT published platforms alongside upcoming platforms NextLoop Studio and NextLoop Tools.',
    h1: 'Platforms & Digital Product Ecosystem',
    eyebrow: 'NextLoop Ecosystem',
    lead: 'Production digital products engineered by NextLoop IT (Pvt) Ltd alongside upcoming SaaS and developer utility platforms.',
    sections: [
      {
        heading: 'Upcoming NextLoop Platforms',
        body: 'NextLoop Studio (studio.nextloopit.com) for AI-assisted business and marketing operations, and NextLoop Tools (tools.nextloopit.com) for free browser utilities.',
        links: [
          { label: 'NextLoop Studio', href: '/products/nextloop-studio' },
          { label: 'NextLoop Tools', href: '/products/nextloop-tools' },
        ],
      },
    ],
  },
  {
    path: '/products/nextloop-studio',
    canonicalPath: '/products/nextloop-studio',
    title: 'NextLoop Studio — AI-Powered Business & Marketing Workspace | NextLoop IT (Pvt) Ltd',
    description:
      'Upcoming AI-powered business and marketing SaaS platform by NextLoop IT (Pvt) Ltd. Planned URL: studio.nextloopit.com.',
    ogImage: '/images/home/studio-upcoming.jpg',
    h1: 'NextLoop Studio',
    eyebrow: 'Upcoming Platform · studio.nextloopit.com',
    lead: 'An upcoming independent AI-powered business and marketing workspace designed to unify campaign workflows, brand messaging, and customer analytics.',
    sections: [
      {
        heading: 'Planned Architecture & Scope',
        body: 'Currently in development under NextLoop IT (Pvt) Ltd. Structured workspace orchestration, AI-assisted content drafting, and campaign performance insight.',
        links: [
          { label: 'Request Early Access Updates', href: '/contact' },
          { label: 'All Platforms', href: '/products' },
        ],
      },
    ],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'NextLoop Studio',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description:
          'Upcoming AI-powered business and marketing SaaS platform by NextLoop IT (Pvt) Ltd.',
      },
    ],
  },
  {
    path: '/products/nextloop-tools',
    canonicalPath: '/products/nextloop-tools',
    title: 'NextLoop Tools — Free Online Utilities & Developer Toolkit | NextLoop IT (Pvt) Ltd',
    description:
      'Upcoming independent free online tools ecosystem by NextLoop IT (Pvt) Ltd. Planned URL: tools.nextloopit.com.',
    ogImage: '/images/home/tools-upcoming.jpg',
    h1: 'NextLoop Tools',
    eyebrow: 'Upcoming Platform · tools.nextloopit.com',
    lead: 'An upcoming free online tools ecosystem featuring fast, privacy-respecting web utilities for developers, analysts, and business teams.',
    sections: [
      {
        heading: 'Planned Architecture & Scope',
        body: 'Zero-signup browser utilities covering developer formatting, SEO inspection, image conversion, and business calculations.',
        links: [
          { label: 'Free Tools Overview', href: '/tools' },
          { label: 'All Platforms', href: '/products' },
        ],
      },
    ],
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'NextLoop Tools',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Web',
        description: 'Upcoming free online utilities ecosystem by NextLoop IT (Pvt) Ltd.',
      },
    ],
  },
  {
    path: '/case-studies',
    canonicalPath: '/case-studies',
    title: 'Case Studies & Selected Work | NextLoop IT (Pvt) Ltd',
    description:
      'Verified software engineering case studies, product deliveries, and technical architectures by NextLoop IT (Pvt) Ltd.',
    h1: 'Selected Work & Engineering Case Studies',
    eyebrow: 'Case Studies',
    lead: 'Production engineering engagements and published product platforms delivered by NextLoop IT (Pvt) Ltd.',
    sections: [
      {
        heading: 'Engineering Delivery',
        body: 'Every featured project in this catalog reflects verified production engineering work managed through our publishing platform.',
        links: [
          { label: 'Explore Solutions', href: '/solutions' },
          { label: 'Start a Project', href: '/contact' },
        ],
      },
    ],
  },
  {
    path: '/insights',
    canonicalPath: '/insights',
    title: 'NextLoop Insights — Technology Blog | NextLoop IT (Pvt) Ltd',
    description:
      'Engineering articles, software architecture notes, AI system insights, and human-reviewed technology news from NextLoop IT (Pvt) Ltd.',
    h1: 'Technology Blog & Engineering Insights',
    eyebrow: 'NextLoop Insights',
    lead: 'Deep dives into custom software architecture, AI automation, SaaS product engineering, and human-reviewed technology briefings.',
    sections: [],
  },
  {
    path: '/tools',
    canonicalPath: '/tools',
    title: 'Free Tools Directory | NextLoop IT (Pvt) Ltd',
    description:
      'Preview upcoming free online utilities on tools.nextloopit.com engineered by NextLoop IT (Pvt) Ltd.',
    h1: 'Free Online Tools Directory',
    eyebrow: 'tools.nextloopit.com (Upcoming)',
    lead: 'An independent browser-first utility platform in development for developers, SEO practitioners, and digital teams.',
    sections: [
      {
        heading: 'Platform Scope',
        body: 'Planned toolkits include developer formatters, SEO & Open Graph inspection helpers, and client-side productivity utilities.',
        links: [{ label: 'Learn About NextLoop Tools', href: '/products/nextloop-tools' }],
      },
    ],
  },
  {
    path: '/contact',
    canonicalPath: '/contact',
    title: 'Contact & Project Consultation | NextLoop IT (Pvt) Ltd',
    description:
      'Consult with NextLoop IT (Pvt) Ltd on custom software, web platforms, e-commerce, SaaS development, and AI automation.',
    h1: 'Start a Technical Consultation',
    eyebrow: 'Contact NextLoop IT',
    lead: 'Speak directly with our engineering team via hello@nextloopit.com or +94 78 892 0777.',
    sections: [
      {
        heading: 'Direct Channels',
        body: 'Email: hello@nextloopit.com · Phone/WhatsApp: +94 78 892 0777 · Sri Lanka.',
      },
    ],
  },
  {
    path: '/privacy-policy',
    canonicalPath: '/privacy-policy',
    title: 'Privacy Policy | NextLoop IT (Pvt) Ltd',
    description: 'Privacy policy governing data collection, inquiries, and security at NextLoop IT (Pvt) Ltd.',
    h1: 'Privacy Policy',
    eyebrow: 'Legal & Governance',
    lead: 'How NextLoop IT (Pvt) Ltd collects, processes, and safeguards information shared through our digital properties.',
    sections: [],
  },
  {
    path: '/terms',
    canonicalPath: '/terms',
    title: 'Terms & Conditions | NextLoop IT (Pvt) Ltd',
    description: 'Terms and conditions governing use of NextLoop IT (Pvt) Ltd websites and services.',
    h1: 'Terms & Conditions',
    eyebrow: 'Legal & Governance',
    lead: 'Terms of use and service guidelines for NextLoop IT (Pvt) Ltd.',
    sections: [],
  },
];

const ROUTE_ALIASES: Record<string, string> = {
  '/about': '/company',
  '/services': '/solutions',
  '/portfolio': '/case-studies',
  '/blog': '/insights',
  '/terms-and-conditions': '/terms',
};

export function findStaticRouteSeo(pathname: string): StaticRouteSeo | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const resolved = ROUTE_ALIASES[normalized] || normalized;
  return STATIC_ROUTES.find((r) => r.path === resolved) || null;
}
