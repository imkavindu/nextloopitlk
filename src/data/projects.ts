export type ProjectStatus = 'live' | 'upcoming' | 'archived';

export interface ProjectEntry {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  image?: string;
  websiteUrl?: string;
  status: ProjectStatus;
  published: boolean;
  featured: boolean;
  displayOrder: number;
  tagline?: string;
  overview?: string;
  capabilities?: string[];
  plannedDomain?: string;
  deliverables?: string[];
}

/**
 * Centralized project & platform registry for NextLoop IT (Pvt) Ltd.
 *
 * Unapproved or unconfirmed portfolio entries are retained here with
 * `published: false` and `featured: false` so their underlying assets and
 * metadata remain intact for future curation without being exposed publicly.
 */
export const PROJECT_REGISTRY: ProjectEntry[] = [
  {
    id: 'prj-nextloop-studio',
    slug: 'nextloop-studio',
    name: 'NextLoop Studio',
    category: 'Upcoming SaaS Platform',
    tagline: 'AI-Powered Business & Marketing SaaS Platform',
    description:
      'An independent AI-powered business and marketing SaaS platform currently in architectural development by NextLoop IT.',
    overview:
      'NextLoop Studio is our upcoming standalone SaaS platform designed to equip modern businesses with AI-assisted marketing workflows, brand operations, and campaign intelligence. It is currently in planning and development and is not yet publicly released.',
    image: '/images/home/studio-upcoming.jpg',
    status: 'upcoming',
    published: true,
    featured: true,
    displayOrder: 1,
    plannedDomain: 'studio.nextloopit.com',
    capabilities: [
      'AI-assisted campaign & content operations workspace',
      'Structured brand voice & asset management',
      'Analytics & workflow automation integrations',
      'Planned deployment at studio.nextloopit.com',
    ],
  },
  {
    id: 'prj-nextloop-tools',
    slug: 'nextloop-tools',
    name: 'NextLoop Tools',
    category: 'Upcoming Platform',
    tagline: 'Free Online Utility & Developer Tools Platform',
    description:
      'An independent free online tools platform being built to provide fast, privacy-respecting utilities for developers, marketers, and business teams.',
    overview:
      'NextLoop Tools will operate as a dedicated free utility directory at tools.nextloopit.com, offering browser-first tools with clean UX and zero clutter. This platform is currently in preparation and not yet launched.',
    image: '/images/home/tools-upcoming.jpg',
    status: 'upcoming',
    published: true,
    featured: true,
    displayOrder: 2,
    plannedDomain: 'tools.nextloopit.com',
    capabilities: [
      'Developer & web engineering utilities',
      'SEO, metadata & structured data helpers',
      'Digital business & productivity utilities',
      'Planned deployment at tools.nextloopit.com',
    ],
  },

  // ---------------------------------------------------------------------------
  // Unpublished / Pending Portfolio Curation (retained for future approval)
  // ---------------------------------------------------------------------------
  {
    id: 'prj-omnidesk',
    slug: 'omnidesk',
    name: 'OmniDesk',
    category: 'Commerce Platform',
    tagline: 'Commerce & Delivery Operations Engine',
    description:
      'Order verification, courier dispatch, and live inventory workflows for e-commerce operations.',
    image: '/images/products/omnidesk.jpg',
    websiteUrl: 'https://omnidesksl.vercel.app',
    status: 'archived',
    published: false,
    featured: false,
    displayOrder: 101,
  },
  {
    id: 'prj-salonsync',
    slug: 'salonsync',
    name: 'SalonSync',
    category: 'Multi-Tenant SaaS',
    tagline: 'Multi-Tenant Appointment & Client Management SaaS',
    description:
      'Multi-tenant appointment scheduling, stylist dispatch, and automated reminder workflows.',
    image: '/images/products/salonsync.jpg',
    websiteUrl: 'https://salonsync-three.vercel.app/',
    status: 'archived',
    published: false,
    featured: false,
    displayOrder: 102,
  },
  {
    id: 'prj-xeviocard',
    slug: 'xeviocard',
    name: 'Xeviocard',
    category: 'Connected Hardware & Commerce',
    tagline: 'Smart NFC Business Cards & Digital Profile Commerce',
    description:
      'Smart NFC cards paired with digital profile management and online ordering workflows.',
    image: '/images/products/xeviocard.jpg',
    websiteUrl: 'https://xeviocard.com',
    status: 'archived',
    published: false,
    featured: false,
    displayOrder: 103,
  },
  {
    id: 'prj-shopx',
    slug: 'shopx-lk',
    name: 'shopx.lk',
    category: 'E-Commerce & Marketplace Engineering',
    tagline: 'High-Speed E-Commerce Marketplace',
    description:
      'High-concurrency online marketplace storefront engineered for rapid navigation and responsive mobile checkout.',
    image: '/images/products/shopx.jpg',
    websiteUrl: 'https://shopx.lk',
    status: 'archived',
    published: false,
    featured: false,
    displayOrder: 104,
  },
  {
    id: 'prj-chatloop',
    slug: 'chatloop',
    name: 'ChatLoop',
    category: 'Conversational AI',
    tagline: 'Multi-Channel Conversational AI Engagement Suite',
    description:
      'Multi-channel customer messaging suite across WhatsApp, Messenger, and web chat.',
    status: 'archived',
    published: false,
    featured: false,
    displayOrder: 105,
  },
];

export function getPublishedProjects(): ProjectEntry[] {
  return PROJECT_REGISTRY.filter((p) => p.published && p.status === 'live').sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getFeaturedProjects(): ProjectEntry[] {
  return PROJECT_REGISTRY.filter((p) => p.published && p.featured && p.status === 'live').sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getUpcomingPlatforms(): ProjectEntry[] {
  return PROJECT_REGISTRY.filter((p) => p.published && p.status === 'upcoming').sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
}

export function getPublicProjectBySlug(slug?: string): ProjectEntry | undefined {
  if (!slug) return undefined;
  return PROJECT_REGISTRY.find((p) => p.published && p.slug === slug);
}
