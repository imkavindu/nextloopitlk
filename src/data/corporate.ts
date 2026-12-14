import {
  Bot,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Globe,
  Layers,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const COMPANY_INFO = {
  legalName: 'NextLoop IT (Pvt) Ltd',
  brandName: 'NextLoop IT',
  domain: 'https://www.nextloopit.com',
  email: 'hello@nextloopit.com',
  phoneDisplay: '+94 78 892 0777',
  whatsappUrl: 'https://wa.me/94788920777',
  country: 'Sri Lanka',
  foundedDisplay: 'April 6, 2026',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/nextloopit/' },
    { label: 'X', href: 'https://x.com/NextloopIT' },
    { label: 'Facebook', href: 'https://web.facebook.com/nextloopit' },
  ],
} as const;

export interface SolutionItem {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  deliverables: string[];
  icon: LucideIcon;
}

export const SOLUTIONS: SolutionItem[] = [
  {
    id: 'custom-software',
    title: 'Custom Software Development',
    shortTitle: 'Custom Software',
    summary:
      'End-to-end engineering of mission-critical web applications, internal operations platforms, and API-driven systems built for long-term maintainability.',
    deliverables: [
      'System architecture & technical specification',
      'Full-stack web & cloud application engineering',
      'Third-party API & ERP/payment integrations',
      'Security hardening & automated deployment pipelines',
    ],
    icon: Code2,
  },
  {
    id: 'web-ecommerce',
    title: 'Web & E-Commerce Development',
    shortTitle: 'Web & E-Commerce',
    summary:
      'High-speed corporate web platforms and scalable online commerce storefronts engineered for reliability, SEO clarity, and seamless checkout flows.',
    deliverables: [
      'Corporate web platforms & design systems',
      'Multi-vendor marketplaces & storefronts',
      'Checkout, payment & logistics integrations',
      'Technical SEO & Core Web Vitals optimization',
    ],
    icon: ShoppingCart,
  },
  {
    id: 'ai-automation',
    title: 'AI Solutions & Automation',
    shortTitle: 'AI & Automation',
    summary:
      'Practical artificial intelligence workflows, conversational assistants, and process automation integrated directly into real business operations.',
    deliverables: [
      'Custom AI assistants & knowledge integrations',
      'Workflow & operational process automation',
      'Fraud intelligence & decision-support pipelines',
      'Human-in-the-loop review & governance controls',
    ],
    icon: Cpu,
  },
  {
    id: 'saas-development',
    title: 'SaaS Product Development',
    shortTitle: 'SaaS Products',
    summary:
      'Multi-tenant software products designed from MVP architecture through subscription billing, role-based access control, and scalable cloud operations.',
    deliverables: [
      'Multi-tenant data & isolation architecture',
      'Role-based access control & workspace management',
      'Subscription lifecycle & operational dashboards',
      'Iterative product roadmapping & release engineering',
    ],
    icon: Layers,
  },
  {
    id: 'digital-business',
    title: 'Digital Business Solutions',
    shortTitle: 'Digital Solutions',
    summary:
      'Coordinated digital transformation initiatives connecting customer touchpoints, digital identity, cloud hosting, and operational analytics.',
    deliverables: [
      'Digital commerce & customer engagement pipelines',
      'Cloud infrastructure, domain & hosting architecture',
      'Analytics instrumentation & conversion clarity',
      'Ongoing maintenance & lifecycle support',
    ],
    icon: Globe,
  },
  {
    id: 'technology-consulting',
    title: 'Technology Consulting',
    shortTitle: 'Tech Consulting',
    summary:
      'Pragmatic architectural guidance, technical audits, performance reviews, and modernization roadmaps for founders and growing enterprises.',
    deliverables: [
      'Codebase, security & performance audits',
      'Platform modernization & migration planning',
      'AI readiness & automation feasibility reviews',
      'Long-term technical partnership & advisory',
    ],
    icon: Compass,
  },
];

export type ProductStatus = 'live' | 'upcoming';

export interface ProductItem {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  status: ProductStatus;
  statusLabel: string;
  summary: string;
  overview: string;
  capabilities: string[];
  externalUrl?: string;
  plannedDomain?: string;
  icon: LucideIcon;
  featuredOnHome?: boolean;
}

export const PRODUCTS: ProductItem[] = [
  {
    slug: 'omnidesk',
    name: 'OmniDesk',
    tagline: 'Autonomous Commerce & Delivery Operations Engine',
    category: 'Commerce Platform',
    status: 'live',
    statusLabel: 'Live Product',
    summary:
      'Helps e-commerce operators reduce refused Cash-on-Delivery orders with ML-assisted phone screening, one-click courier dispatch (Trans Express, Koombiyo, Domex), and live inventory balancing.',
    overview:
      'OmniDesk unifies order verification, courier dispatch, and inventory tracking for modern e-commerce businesses operating in high-COD markets. By screening risky orders before fulfillment and automating carrier handoffs, teams cut operational overhead and protect fulfillment margins.',
    capabilities: [
      'ML-assisted phone number & order risk screening',
      'One-click dispatch integration with Trans Express, Koombiyo & Domex',
      'Real-time stock synchronization and operational visibility',
      'Centralized order management dashboard',
    ],
    externalUrl: 'https://omnidesksl.vercel.app',
    icon: Briefcase,
    featuredOnHome: true,
  },
  {
    slug: 'salonsync',
    name: 'SalonSync',
    tagline: 'Multi-Tenant Appointment & Client Management SaaS',
    category: 'Multi-Tenant SaaS',
    status: 'live',
    statusLabel: 'Live Product',
    summary:
      'All-in-one multi-tenant appointment scheduling and client management system built for salons and spas, automating bookings, stylist dispatch, calendar sync, and SMS reminders.',
    overview:
      'SalonSync gives salon and spa businesses a clean, multi-tenant cloud workspace to manage appointments, staff schedules, client history, and automated notifications without manual spreadsheet coordination.',
    capabilities: [
      'Multi-tenant organization & branch architecture',
      'Automated booking pipelines & stylist scheduling',
      'Real-time calendar synchronization',
      'Automated SMS appointment reminders',
    ],
    externalUrl: 'https://salonsync-three.vercel.app/',
    icon: Layers,
    featuredOnHome: true,
  },
  {
    slug: 'xeviocard',
    name: 'Xeviocard',
    tagline: 'Smart NFC Business Cards & Digital Profile Commerce',
    category: 'Connected Hardware & Commerce',
    status: 'live',
    statusLabel: 'Live Product',
    summary:
      'Smart NFC business cards paired with custom digital profile management and an integrated online ordering experience.',
    overview:
      'Xeviocard bridges physical networking hardware with dynamic digital profiles. Professionals and corporate teams can order custom NFC cards online and update their digital contact profiles in real time.',
    capabilities: [
      'Smart NFC card ordering & customization storefront',
      'Real-time digital business profile management',
      'Instant contactless profile sharing across mobile devices',
      'Streamlined e-commerce fulfillment workflow',
    ],
    externalUrl: 'https://xeviocard.com',
    icon: ShieldCheck,
    featuredOnHome: true,
  },
  {
    slug: 'chatloop',
    name: 'ChatLoop',
    tagline: 'Multi-Channel Conversational AI Engagement Suite',
    category: 'Conversational AI',
    status: 'upcoming',
    statusLabel: 'In Development',
    summary:
      'Upcoming multi-channel customer engagement hub automating conversations across WhatsApp, Messenger, and Web with domain-tuned AI.',
    overview:
      'ChatLoop is being engineered by NextLoop IT to unify business messaging across WhatsApp, Messenger, and web chat with reliable AI-assisted responses and seamless human handoff. Currently in active development.',
    capabilities: [
      'Unified inbox for WhatsApp, Messenger & Web chat',
      'Domain-grounded conversational AI workflows',
      'Lead qualification & CRM handoff pipelines',
      'Human escalation & supervision controls',
    ],
    icon: Bot,
    featuredOnHome: true,
  },
  {
    slug: 'nextloop-studio',
    name: 'NextLoop Studio',
    tagline: 'AI-Powered Business & Marketing SaaS Platform',
    category: 'Upcoming SaaS Platform',
    status: 'upcoming',
    statusLabel: 'Upcoming Platform',
    plannedDomain: 'studio.nextloopit.com',
    summary:
      'An independent AI-powered business and marketing SaaS platform currently in architectural development by NextLoop IT.',
    overview:
      'NextLoop Studio is our upcoming standalone SaaS platform designed to equip modern businesses with AI-assisted marketing workflows, brand operations, and campaign intelligence. It is currently in planning and development and is not yet publicly released.',
    capabilities: [
      'AI-assisted campaign & content operations workspace',
      'Structured brand voice & asset management',
      'Analytics & workflow automation integrations',
      'Planned deployment at studio.nextloopit.com',
    ],
    icon: Sparkles,
    featuredOnHome: false,
  },
  {
    slug: 'nextloop-tools',
    name: 'NextLoop Tools',
    tagline: 'Free Online Utility & Developer Tools Platform',
    category: 'Upcoming Platform',
    status: 'upcoming',
    statusLabel: 'Upcoming Platform',
    plannedDomain: 'tools.nextloopit.com',
    summary:
      'An independent free online tools platform being built to provide fast, privacy-respecting utilities for developers, marketers, and business teams.',
    overview:
      'NextLoop Tools will operate as a dedicated free utility directory at tools.nextloopit.com, offering browser-first tools with clean UX and zero clutter. This platform is currently in preparation and not yet launched.',
    capabilities: [
      'Developer & web engineering utilities',
      'SEO, metadata & structured data helpers',
      'Digital business & productivity utilities',
      'Planned deployment at tools.nextloopit.com',
    ],
    icon: Wrench,
    featuredOnHome: false,
  },
];

export interface CaseStudyItem {
  slug: string;
  title: string;
  clientOrProduct: string;
  category: string;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
  liveUrl?: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: 'shopx-lk',
    title: 'shopx.lk — High-Speed E-Commerce Marketplace',
    clientOrProduct: 'shopx.lk',
    category: 'E-Commerce & Marketplace Engineering',
    summary:
      'High-concurrency online marketplace engineered for rapid page responsiveness, reliable storefront navigation, and streamlined customer purchasing.',
    challenge:
      'Delivering a fast, dependable shopping experience capable of handling concurrent catalog browsing and checkout traffic without front-end bottlenecks.',
    approach:
      'Engineered an optimized storefront architecture focused on asset efficiency, responsive mobile commerce UX, and clean checkout workflows.',
    deliverables: [
      'High-performance marketplace storefront',
      'Mobile-first catalog & checkout UX',
      'Speed & rendering optimization',
    ],
    liveUrl: 'https://shopx.lk',
  },
  {
    slug: 'omnidesk-commerce',
    title: 'OmniDesk — COD Risk Screening & Courier Automation',
    clientOrProduct: 'OmniDesk',
    category: 'Commerce Operations & AI',
    summary:
      'Unified commerce operations platform integrating ML-assisted phone screening, multi-courier dispatch, and live stock synchronization.',
    challenge:
      'E-commerce merchants lose significant operating margin to unverified Cash-on-Delivery orders and manual multi-courier dispatch workflows.',
    approach:
      'Built an autonomous commerce engine combining risk intelligence with one-click integrations for Trans Express, Koombiyo, and Domex alongside live inventory balancing.',
    deliverables: [
      'ML-assisted COD screening workflow',
      'Trans Express, Koombiyo & Domex dispatch integrations',
      'Live inventory management interface',
    ],
    liveUrl: 'https://omnidesksl.vercel.app',
  },
  {
    slug: 'salonsync-saas',
    title: 'SalonSync — Multi-Tenant Booking & Dispatch SaaS',
    clientOrProduct: 'SalonSync',
    category: 'Multi-Tenant SaaS Architecture',
    summary:
      'Cloud scheduling and client management SaaS supporting multiple salon and spa tenants with real-time calendar synchronization and SMS notifications.',
    challenge:
      'Service businesses needed a reliable, multi-tenant scheduling platform that eliminates booking conflicts and automates client reminders.',
    approach:
      'Architected a multi-tenant web platform with role-aware scheduling, real-time calendar sync, stylist dispatch queues, and automated SMS reminders.',
    deliverables: [
      'Multi-tenant SaaS architecture',
      'Real-time booking & stylist calendar sync',
      'Automated SMS notification pipeline',
    ],
    liveUrl: 'https://salonsync-three.vercel.app/',
  },
  {
    slug: 'xeviocard-nfc',
    title: 'Xeviocard — Connected NFC Hardware & Digital Profiles',
    clientOrProduct: 'Xeviocard.com',
    category: 'Connected Commerce & Web Platform',
    summary:
      'Integrated e-commerce and digital profile management platform powering smart NFC business cards.',
    challenge:
      'Unifying physical NFC card purchasing with an intuitive self-service digital profile experience across mobile browsers.',
    approach:
      'Designed and built an end-to-end storefront and dynamic profile management portal tailored for instant mobile NFC tap interactions.',
    deliverables: [
      'Custom NFC card e-commerce storefront',
      'Dynamic digital profile builder',
      'Responsive cross-device profile pages',
    ],
    liveUrl: 'https://xeviocard.com',
  },
];

export interface CapabilityGroup {
  title: string;
  description: string;
  stack: string[];
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    title: 'Web, UI & Interactive Engineering',
    description:
      'Type-safe front-end architectures with responsive design systems, accessible interfaces, and controlled WebGL/motion engineering.',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js / WebGL', 'GSAP'],
  },
  {
    title: 'Backend, APIs & Cloud Platforms',
    description:
      'Resilient serverless and Node.js APIs built with strict validation, rate limiting, observability, and clean deployment pipelines.',
    stack: ['Node.js', 'REST APIs', 'Serverless Architecture', 'PostgreSQL', 'Edge Security', 'CI/CD'],
  },
  {
    title: 'AI & Operational Automation',
    description:
      'Practical LLM integrations, document/content workflows, conversational assistants, and human-in-the-loop automation systems.',
    stack: ['Gemini API', 'AI Workflows', 'Structured Outputs', 'Human-in-the-Loop', 'Process Automation'],
  },
  {
    title: 'Commerce & Multi-Tenant SaaS',
    description:
      'Multi-tenant workspaces, role-based access control, payment & logistics integrations, and scalable e-commerce storefronts.',
    stack: ['Multi-Tenancy', 'RBAC', 'Courier & Payment APIs', 'Technical SEO', 'Performance Audits'],
  },
];

export const INSIGHT_CATEGORIES = [
  'All Topics',
  'Software Architecture',
  'AI Engineering',
  'SaaS & Products',
  'Web Performance',
  'Technology News',
] as const;

export const UPCOMING_TOOL_CATEGORIES = [
  {
    title: 'Developer & Web Utilities',
    description: 'JSON/schema formatters, regex testers, HTTP header inspectors, and encoding helpers.',
    status: 'Planned for tools.nextloopit.com',
  },
  {
    title: 'SEO & Metadata Inspectors',
    description: 'Open Graph previewers, structured data validators, canonical checkers, and robots/sitemap utilities.',
    status: 'Planned for tools.nextloopit.com',
  },
  {
    title: 'Business & Operations Helpers',
    description: 'Margin calculators, QR/UTM builders, and lightweight workflow converters for digital teams.',
    status: 'Planned for tools.nextloopit.com',
  },
];

export const CONTACT_SERVICE_OPTIONS = [
  'Custom Software Development',
  'Web & E-Commerce Development',
  'AI Solutions & Automation',
  'SaaS Product Development',
  'Digital Business Solutions',
  'Technology Consulting',
  'Product Inquiry / Partnership',
] as const;
